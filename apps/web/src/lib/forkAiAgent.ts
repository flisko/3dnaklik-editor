import { finishBuild, photoForBuild, sendTurn, startBuild, type BuildBalances, type BuildTurn, type PhotoEncoder, type ToolResult } from "@/lib/forkAiClient";
import { executeToolCall, type RunCommand, type ToolCall, type ToolOutcome } from "@/lib/forkAiTools";
import { loadRuntime, type Runtime } from "@/lib/forkAiRuntime";
import { runEditorCommand } from "@/lib/forkEditorCommands";

/**
 * 3DnaKlik fork: the build loop. The prompt starts a build; each BuildTurn of the server asks for tool calls, which run
 * one at a time in the open design, and their results go back in ONE sendTurn, until the build is done. The panel
 * (UI) reads the events; raw calls and results only, no wording.
 */

export type BuildEvent =
  | { type: "turn"; seq: number; text: string }
  | { type: "step"; phase: "start"; call: ToolCall }
  | { type: "step"; phase: "end"; call: ToolCall; result: ToolOutcome }
  | { type: "done"; status: "done" | "cancelled" | "failed"; charged: boolean; balances?: BuildBalances; text: string }
  /**
   * The build could not go on. `activeBuildId`: the start was refused with `build_active`, and this is the user's open
   * build, which the panel can finish (ruling 21). `charged` and `balances`: the server's answer when a build that had
   * started is finished as failed, which applies the charging rule (built geometry is charged); absent when that answer
   * did not come.
   */
  | { type: "error"; code: string; activeBuildId?: string; charged?: boolean; balances?: BuildBalances };

export type BuildApi = Pick<typeof import("@/lib/forkAiClient"), "startBuild" | "sendTurn" | "finishBuild">;

export type BuildOptions = {
  prompt: string;
  locale: "sl" | "en";
  /** A drawing or photo of the part, read by Claude with the prompt. */
  photo?: File | null;
  /** The tests' stand-in for the canvas that re-encodes the photo. */
  encodePhoto?: PhotoEncoder;
  api?: BuildApi;
  runtime?: Runtime;
  run?: RunCommand;
  onEvent: (event: BuildEvent) => void;
  signal?: AbortSignal;
};

export const MAX_SCENE_CHARS = 50000;

const errorCode = (error: unknown) => (error && typeof error === "object" && typeof (error as { code?: unknown }).code === "string" ? (error as { code: string }).code : "unknown");

/** The open build a `build_active` answer names in its body (ruling 21). */
export function activeBuildId(error: unknown): string | null {
  if (errorCode(error) !== "build_active") return null;
  const body = error && typeof error === "object" ? (error as { body?: unknown }).body : null;
  const id = body && typeof body === "object" ? (body as { buildId?: unknown }).buildId : null;
  return typeof id === "string" && id !== "" ? id : null;
}

/** The scene the build starts from; when its JSON is too long, a compact list of objects that fits, marked truncated. */
async function readScene(run: RunCommand, runtime: Runtime): Promise<unknown> {
  const scene = await run("get_scene", {}, { timeoutMs: runtime.timeouts.read_scene ?? 15000 });
  if (JSON.stringify(scene).length <= MAX_SCENE_CHARS) return scene;
  const listed = (await run("list_objects", {}, { timeoutMs: runtime.timeouts.list_objects ?? 15000 })) as { objects?: unknown[] };
  const objects = [...(listed?.objects ?? [])];
  const compact = () => ({ objects, truncated: true });
  while (objects.length > 0 && JSON.stringify(compact()).length > MAX_SCENE_CHARS) objects.pop();
  return compact();
}

const isAbort = (error: unknown) => error instanceof Error && error.name === "AbortError";

/** Never rejects: whatever goes wrong ends as an `error` or `done` event. */
export async function runBuild(options: BuildOptions): Promise<void> {
  const { prompt, locale, onEvent, signal } = options;
  const api: BuildApi = options.api ?? { startBuild, sendTurn, finishBuild };
  const run = options.run ?? runEditorCommand;
  let buildId: string | null = null;
  // Stop: the server decides what it costs (geometry already built is charged and comes back as `done`). The results
  // of the calls that ran go with it. finishBuild tries a dropped connection, 429 or 5xx again itself; a finish that
  // still fails is reported as it is, never turned into `failed`.
  const stop = async (id: string, partial?: { seq: number; toolResults: ToolResult[] }) => {
    try {
      const finished = await api.finishBuild(id, "cancelled", partial);
      onEvent({ type: "done", status: finished.status, charged: finished.charged, balances: finished.balances, text: "" });
    } catch (error) {
      onEvent({ type: "error", code: errorCode(error) });
    }
  };
  // The results of the turn being answered, as they come: Stop and a local failure both send them with the finish.
  let partial: { seq: number; toolResults: ToolResult[] } | undefined;
  try {
    // The picture first: one that cannot be sent ends the request before anything starts or is paid.
    const image = options.photo ? await photoForBuild(options.photo, options.encodePhoto) : undefined;
    const runtime = options.runtime ?? (await loadRuntime());
    const scene = await readScene(run, runtime);
    if (signal?.aborted) {
      onEvent({ type: "done", status: "cancelled", charged: false, text: "" });
      return;
    }
    let turn: BuildTurn = await api.startBuild({ toolset: runtime.toolset, prompt, locale, scene, ...(image ? { image } : {}) });
    buildId = turn.buildId;
    for (;;) {
      onEvent({ type: "turn", seq: turn.seq, text: turn.text });
      if (turn.done) {
        onEvent({ type: "done", status: turn.status ?? "done", charged: turn.charged ?? false, balances: turn.balances, text: turn.text });
        return;
      }
      const results: ToolResult[] = [];
      partial = { seq: turn.seq, toolResults: results };
      for (const call of turn.toolCalls) {
        if (signal?.aborted) return await stop(turn.buildId, partial);
        onEvent({ type: "step", phase: "start", call });
        const { mutated, ...result } = await executeToolCall(call, runtime, run);
        onEvent({ type: "step", phase: "end", call, result: { ...result, mutated } });
        results.push(result);
      }
      // A Stop during the last call must not start another paid turn.
      if (signal?.aborted) return await stop(turn.buildId, partial);
      turn = await api.sendTurn(turn.buildId, { seq: turn.seq, toolResults: results }, signal);
    }
  } catch (error) {
    // A Stop while sendTurn waits to retry is a Stop, not a failure.
    if (buildId && isAbort(error)) return stop(buildId, partial);
    // Finishing as failed applies the charging rule too: what it cost is the server's answer, never assumed. The
    // results of the calls that ran go with it, as on Stop, so geometry they built counts (ruling 20a); the server
    // ignores them when it had already taken that turn.
    const finished = buildId ? await api.finishBuild(buildId, "failed", partial).catch(() => undefined) : undefined;
    const active = activeBuildId(error);
    onEvent({
      type: "error",
      code: errorCode(error),
      ...(active ? { activeBuildId: active } : {}),
      ...(finished ? { charged: finished.charged, balances: finished.balances } : {}),
    });
  }
}
