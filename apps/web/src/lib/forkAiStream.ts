import type { ToolResult } from "@/lib/forkAiClient";
import { describeStep, printCheckFindings, type AiLang } from "@/lib/forkAiStrings";
import type { ToolCall, ToolOutcome } from "@/lib/forkAiTools";

/**
 * 3DnaKlik fork: an AI build read as a conversation (components/ForkAiBuildStream.tsx): Claude's text, then each step
 * with an icon for its kind and the pictures Claude takes, the earlier steps folded away, and the print-check badge of
 * the result card (components/ForkAiResultCard.tsx). Pure: the pictures are the ones already in the tool results.
 */

/** What the panel keeps of a build, in order: Claude's text of a turn, or a tool step and (once it ran) its result. */
export type BuildEntry = { key: string; kind: "text"; text: string } | { key: string; kind: "step"; call: ToolCall; result?: ToolOutcome };

/** The icon a step gets. */
export type StepKind = "shape" | "hole" | "walls" | "edges" | "repeat" | "combine" | "look" | "check" | "other";

/** Tools that add a body of their own, like create_shape (and every create_* tool). */
const CREATORS = new Set(["text_block", "layer_text", "layer_icon", "sweep_sketch", "loft_sketches", "support_rib"]);

const KINDS: Record<string, StepKind> = {
  hollow_object: "walls",
  make_lid: "walls",
  apply_edge_treatment: "edges",
  change_edge_treatment: "edges",
  array_objects: "repeat",
  group_objects: "combine",
  boolean_cut: "combine",
  intersect_objects: "combine",
  hull_objects: "combine",
  capture_image: "look",
  check_print: "check",
  check_clearance: "check",
  check_layers: "check",
};

export function stepKind(call: Pick<ToolCall, "name" | "input">): StepKind {
  if (call.name === "create_shape") return call.input?.hole === true ? "hole" : "shape";
  if (call.name.startsWith("create_") || CREATORS.has(call.name)) return "shape";
  return KINDS[call.name] ?? "other";
}

/** How many steps of a build stay open; the earlier ones fold into "+ N earlier steps". */
export const VISIBLE_STEPS = 6;

/** The last `visible` lines, and how many fold away before them; all of them once expanded. */
export function foldSteps<T>(lines: T[], visible = VISIBLE_STEPS, expanded = false): { hidden: number; shown: T[] } {
  if (expanded || lines.length <= visible) return { hidden: 0, shown: lines };
  const hidden = lines.length - visible;
  return { hidden, shown: lines.slice(hidden) };
}

export type PrintBadge = { ok: true } | { ok: false; count: number; names: string[] };

/**
 * The result card's print-check line, from the build's last successful check_print: ready, or what to look at (one
 * name per kind of problem). Null when the build ran no check, or the last one checked only the selected objects
 * (that says nothing of the whole design): the card then offers the check itself.
 */
export function printBadge(results: { call: Pick<ToolCall, "name">; result?: Pick<ToolOutcome, "ok" | "content"> }[], lang: AiLang = "en"): PrintBadge | null {
  const last = [...results].reverse().find((step) => step.call.name === "check_print" && step.result?.ok);
  if (!last?.result) return null;
  let answer: unknown;
  try {
    answer = JSON.parse(last.result.content);
  } catch {
    return null;
  }
  if (!answer || typeof answer !== "object" || (answer as { scope?: unknown }).scope === "selection") return null;
  const names = printCheckFindings(answer, lang);
  return names.length ? { ok: false, count: names.length, names } : { ok: true };
}

/** A picture of a tool result as a data URL, for an <img>. */
export function pictureUrl(image: ToolResult["image"]): string | null {
  return image ? `data:${image.mediaType};base64,${image.data}` : null;
}

export type StepLine = {
  key: string;
  kind: "step";
  status: "running" | "ok" | "failed";
  step: StepKind;
  text: string;
  /** The same step done several times in a row (Claude looks at the design again): one line with a count. */
  count: number;
  picture: string | null;
};
export type StreamLine = { key: string; kind: "text"; text: string } | StepLine;

/** The build's entries as the conversation's lines: each step in plain words, every picture on its own line. */
export function streamLines(entries: BuildEntry[], lang: AiLang): StreamLine[] {
  const out: StreamLine[] = [];
  for (const entry of entries) {
    if (entry.kind === "text") {
      out.push({ key: entry.key, kind: "text", text: entry.text });
      continue;
    }
    const status = !entry.result ? "running" : entry.result.ok ? "ok" : "failed";
    const text = describeStep(entry.call, entry.result, lang);
    const picture = entry.result?.ok ? pictureUrl(entry.result.image) : null;
    const previous = out[out.length - 1];
    if (!picture && status === "ok" && previous?.kind === "step" && previous.status === "ok" && !previous.picture && previous.text === text) previous.count += 1;
    else out.push({ key: entry.key, kind: "step", status, step: stepKind(entry.call), text, count: 1, picture });
  }
  return out;
}

export type FoldedLine = StreamLine | { key: string; kind: "more"; steps: number; first: string };

/**
 * The lines with all but the last VISIBLE_STEPS steps folded: Claude's text stays, and "+ N earlier steps" sits where
 * the first folded step was (`first`, to bring the focus there once they are open again).
 */
export function foldStream(lines: StreamLine[], expanded = false): FoldedLine[] {
  const steps = lines.filter((line): line is StepLine => line.kind === "step");
  const { hidden } = foldSteps(steps, VISIBLE_STEPS, expanded);
  if (!hidden) return lines;
  const folded = new Set<StreamLine>(steps.slice(0, hidden));
  const more: FoldedLine = { key: "more", kind: "more", steps: steps.slice(0, hidden).reduce((sum, line) => sum + line.count, 0), first: steps[0].key };
  const out: FoldedLine[] = [];
  for (const line of lines) {
    if (!folded.has(line)) out.push(line);
    else if (!out.includes(more)) out.push(more);
  }
  return out;
}

/** The first `max` characters of a prompt, cut with an ellipsis. */
export function clip(text: string, max = 60): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max).trimEnd()}…` : flat;
}
