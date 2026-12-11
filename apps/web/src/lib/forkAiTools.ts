import { flattenShapeSettings, lookupShapeSettings, unknownShapeSettings } from "../../../../scripts/layerling-mcp-shape-settings.mjs"; // 3DnaKlik fork: pure module shared with the MCP server, never copied
import type { ToolResult } from "@/lib/forkAiClient";
import { runEditorCommand } from "@/lib/forkEditorCommands";
import type { Runtime } from "@/lib/forkAiRuntime";

/**
 * 3DnaKlik fork: runs one tool call of Claude in the open design (contract sections 2 and 4). Never throws: a failure
 * is a result with `ok: false` that Claude reads. Only the toolset's own tools run (the runtime's `tools`, ruling 24):
 * the editor also answers commands such as clear_history or open_project, which no tool of the toolset names.
 */

export type ToolCall = { id: string; name: string; input: Record<string, unknown> };
export type ToolOutcome = ToolResult & { mutated: boolean };
export type RunCommand = (action: string, params: Record<string, unknown>, options: { timeoutMs: number }) => Promise<unknown>;
/** Scales a picture (a data URL) to a longest side of `maxPx` as JPEG; the base64 comes back without a prefix. */
export type ImageScaler = (dataUrl: string, maxPx: number) => Promise<{ mediaType: "image/jpeg"; data: string }>;

const COMMAND_NAMES: Record<string, string> = { read_scene: "get_scene", paint: "paint_object" };
export const UNAVAILABLE_TOOL = "This tool is not available.";
const DEFAULT_TIMEOUT_MS = 15000;
const MAX_CONTENT = 20000;
const MAX_IMAGE = 1_500_000;
const IMAGE_PX = 768;

export const canvasImageScaler: ImageScaler = async (dataUrl, maxPx) => {
  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("The picture could not be read"));
    image.src = dataUrl;
  });
  const scale = Math.min(1, maxPx / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas_unavailable");
  // White under a transparent picture, or JPEG turns it black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { mediaType: "image/jpeg", data: canvas.toDataURL("image/jpeg", 0.85).replace(/^data:image\/jpeg;base64,/, "") };
};

export function trimContent(text: string): string {
  if (text.length <= MAX_CONTENT) return text;
  // The marker counts toward the limit: the whole content stays at 20 000 characters or fewer.
  let keep = MAX_CONTENT;
  let marker = "";
  for (let i = 0; i < 3; i += 1) {
    marker = `…[trimmed ${text.length - keep} characters]`;
    keep = MAX_CONTENT - marker.length;
  }
  marker = `…[trimmed ${text.length - keep} characters]`;
  return `${text.slice(0, keep)}${marker}`.slice(0, MAX_CONTENT);
}

async function answerFor(call: ToolCall, runtime: Runtime, run: RunCommand, scale: ImageScaler): Promise<{ answer: unknown; image?: ToolResult["image"] }> {
  const { name } = call;
  const input = call.input ?? {};
  const timeoutMs = runtime.timeouts[name] ?? DEFAULT_TIMEOUT_MS;
  if (name === "shape_settings") {
    return { answer: lookupShapeSettings(runtime.settings.schema, runtime.settings.kinds, input.kinds ?? input.kind, input.topics) };
  }
  let params = input;
  if (name === "create_shape" || name === "update_object") {
    const toolProperties = runtime.settings.toolProperties[name];
    const schema = runtime.settings.schema;
    let kind: string | undefined;
    if (name === "create_shape") {
      kind = typeof input.kind === "string" ? input.kind : "box";
    } else if (unknownShapeSettings(input, { schema, toolProperties }).length) {
      // Only when a name is wrong: the object's kind lets the message name its settings (as the MCP server does).
      try {
        const listed = (await run("list_objects", {}, { timeoutMs: runtime.timeouts.list_objects ?? DEFAULT_TIMEOUT_MS })) as { objects?: { id?: unknown; kind?: string }[]; shapes?: { id?: unknown; kind?: string }[] } | undefined;
        kind = (listed?.objects ?? listed?.shapes ?? []).find((object) => object.id === input.id)?.kind;
      } catch {
        kind = undefined;
      }
    }
    params = flattenShapeSettings(input, { schema, toolProperties, kind });
  }
  if (name === "capture_image") {
    const picture = (await run("capture_image", { ...params, clean: true }, { timeoutMs })) as { dataUrl?: unknown } & Record<string, unknown>;
    const { dataUrl, ...rest } = picture ?? {};
    if (typeof dataUrl !== "string" || dataUrl.length < 100) throw new Error("The editor returned no picture");
    const image = await scale(dataUrl, IMAGE_PX);
    if (image.data.length > MAX_IMAGE) throw new Error("The picture is too large to send");
    return { answer: rest, image };
  }
  return { answer: await run(COMMAND_NAMES[name] ?? name, params, { timeoutMs }) };
}

export async function executeToolCall(call: ToolCall, runtime: Runtime, run: RunCommand = runEditorCommand, scale: ImageScaler = canvasImageScaler): Promise<ToolOutcome> {
  // shape_settings is answered here in the browser, never by the editor, so it needs no place on the list.
  if (call.name !== "shape_settings" && !runtime.tools.includes(call.name)) {
    return { toolUseId: call.id, ok: false, content: UNAVAILABLE_TOOL, mutated: false };
  }
  try {
    const { answer, image } = await answerFor(call, runtime, run, scale);
    const ok = true;
    return {
      toolUseId: call.id,
      ok,
      content: trimContent(JSON.stringify(answer ?? null)),
      ...(image ? { image } : {}),
      mutated: ok && !runtime.readOnlyTools.includes(call.name),
    };
  } catch (error) {
    return { toolUseId: call.id, ok: false, content: trimContent(error instanceof Error ? error.message : String(error)), mutated: false };
  }
}
