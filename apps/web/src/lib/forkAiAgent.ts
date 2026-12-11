import { finishBuild, sendTurn, startBuild, type BuildBalances, type BuildTurn, type ToolResult } from "@/lib/forkAiClient";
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
  | { type: "error"; code: string };

export type BuildApi = Pick<typeof import("@/lib/forkAiClient"), "startBuild" | "sendTurn" | "finishBuild">;

export type BuildOptions = {
  prompt: string;
  locale: "sl" | "en";
  api?: BuildApi;
  runtime?: Runtime;
  run?: RunCommand;
  onEvent: (event: BuildEvent) => void;
  signal?: AbortSignal;
};

export const MAX_SCENE_CHARS = 50000;

const errorCode = (error: unknown) => (error && typeof error === "object" && typeof (error as { code?: unknown }).code === "string" ? (error as { code: string }).code : "unknown");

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

/** Never rejects: whatever goes wrong ends as an `error` or `done` event. */
export async function runBuild(options: BuildOptions): Promise<void> {
  const { prompt, locale, onEvent, signal } = options;
  const api: BuildApi = options.api ?? { startBuild, sendTurn, finishBuild };
  const run = options.run ?? runEditorCommand;
  let buildId: string | null = null;
  try {
    const runtime = options.runtime ?? (await loadRuntime());
    const scene = await readScene(run, runtime);
    let turn: BuildTurn = await api.startBuild({ toolset: runtime.toolset, prompt, locale, scene });
    buildId = turn.buildId;
    for (;;) {
      onEvent({ type: "turn", seq: turn.seq, text: turn.text });
      if (turn.done) {
        onEvent({ type: "done", status: turn.status ?? "done", charged: turn.charged ?? false, balances: turn.balances, text: turn.text });
        return;
      }
      const results: ToolResult[] = [];
      for (const call of turn.toolCalls) {
        if (signal?.aborted) {
          // The server decides what the stop costs: geometry already built is charged and comes back as `done`.
          const finished = await api.finishBuild(turn.buildId, "cancelled");
          onEvent({ type: "done", status: finished.status, charged: finished.charged, balances: finished.balances, text: "" });
          return;
        }
        onEvent({ type: "step", phase: "start", call });
        const { mutated, ...result } = await executeToolCall(call, runtime, run);
        onEvent({ type: "step", phase: "end", call, result: { ...result, mutated } });
        results.push(result);
      }
      turn = await api.sendTurn(turn.buildId, { seq: turn.seq, toolResults: results }, signal);
    }
  } catch (error) {
    if (buildId) await api.finishBuild(buildId, "failed").catch(() => undefined);
    onEvent({ type: "error", code: errorCode(error) });
  }
}
