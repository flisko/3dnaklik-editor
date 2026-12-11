import { describe, expect, it, vi } from "vitest";
import { runBuild, type BuildApi, type BuildEvent } from "@/lib/forkAiAgent";
import { AiApiError, type BuildTurn } from "@/lib/forkAiClient";
import { realRuntime } from "./forkAiSupport";

const runtime = realRuntime();
const turn = (seq: number, names: string[], extra: Partial<BuildTurn> = {}): BuildTurn => ({
  buildId: "b1", seq, text: `t${seq}`, done: false, stopReason: "tool_use",
  toolCalls: names.map((name, i) => ({ id: `c${seq}-${i}`, name, input: {} })), ...extra,
});
const balances = { free_gpu: 1, paid: 2 };

function setup(turns: BuildTurn[], overrides: Partial<BuildApi> = {}) {
  const queue = [...turns];
  const api = {
    startBuild: vi.fn(async () => queue.shift()!),
    sendTurn: vi.fn(async () => queue.shift()!),
    finishBuild: vi.fn(async () => ({ buildId: "b1", status: "cancelled" as const, charged: false, balances })),
    ...overrides,
  } as unknown as BuildApi & { startBuild: ReturnType<typeof vi.fn>; sendTurn: ReturnType<typeof vi.fn>; finishBuild: ReturnType<typeof vi.fn> };
  const events: BuildEvent[] = [];
  let running = 0;
  let max = 0;
  const log: string[] = [];
  const run = vi.fn(async (action: string) => {
    running += 1;
    max = Math.max(max, running);
    log.push(action);
    await new Promise((r) => setTimeout(r, 1));
    running -= 1;
    return action === "get_scene" ? { shapes: [] } : { ok: action };
  });
  return { api, events, run, log, concurrency: () => max, onEvent: (e: BuildEvent) => events.push(e) };
}

describe("runBuild", () => {
  it("sends the toolset hash and scene, runs calls in order one at a time, one sendTurn per turn, and ends on done", async () => {
    const s = setup([turn(1, ["list_objects", "create_shape"]), turn(2, ["read_scene"]), turn(3, [], { done: true, status: "done", charged: true, balances, stopReason: "end_turn" })]);
    await runBuild({ prompt: "a box", locale: "en", api: s.api, runtime, run: s.run, onEvent: s.onEvent });
    expect(s.api.startBuild).toHaveBeenCalledWith({ toolset: runtime.toolset, prompt: "a box", locale: "en", scene: { shapes: [] } });
    expect(s.api.sendTurn).toHaveBeenCalledTimes(2);
    const first = s.api.sendTurn.mock.calls[0];
    expect(first[1].seq).toBe(1);
    expect(first[1].toolResults.map((r: { toolUseId: string }) => r.toolUseId)).toEqual(["c1-0", "c1-1"]);
    expect(first[1].toolResults[0]).not.toHaveProperty("mutated");
    expect(s.concurrency()).toBe(1);
    expect(s.log).toEqual(["get_scene", "list_objects", "create_shape", "get_scene"]);
    expect(s.events.map((e) => (e.type === "step" ? `step-${e.phase}` : e.type))).toEqual(["turn", "step-start", "step-end", "step-start", "step-end", "turn", "step-start", "step-end", "turn", "done"]);
    expect(s.events.at(-1)).toMatchObject({ type: "done", status: "done", charged: true, balances });
    expect(s.api.finishBuild).not.toHaveBeenCalled();
  });

  it("stops between calls: finishes the build and passes the server's status through", async () => {
    const controller = new AbortController();
    const s = setup([turn(1, ["create_shape", "update_object", "delete_objects"])], {
      finishBuild: vi.fn(async () => ({ buildId: "b1", status: "done" as const, charged: true, balances })),
    });
    const run = vi.fn(async (action: string) => {
      if (action === "create_shape") controller.abort();
      return {};
    });
    await runBuild({ prompt: "p", locale: "sl", api: s.api, runtime, run, onEvent: s.onEvent, signal: controller.signal });
    expect(run.mock.calls.map((c) => c[0])).toEqual(["get_scene", "create_shape"]);
    expect(s.api.finishBuild).toHaveBeenCalledWith("b1", "cancelled");
    expect(s.api.sendTurn).not.toHaveBeenCalled();
    expect(s.events.at(-1)).toMatchObject({ type: "done", status: "done", charged: true });
  });

  it("falls back to a compact object list when the scene is too long", async () => {
    const s = setup([turn(1, [], { done: true, status: "done" })]);
    const objects = Array.from({ length: 900 }, (_, i) => ({ id: `o${i}`, name: "n".repeat(100) }));
    const run = vi.fn(async (action: string) => (action === "get_scene" ? { blob: "x".repeat(60000) } : { objects }));
    await runBuild({ prompt: "p", locale: "en", api: s.api, runtime, run, onEvent: s.onEvent });
    const scene = s.api.startBuild.mock.calls[0][0].scene;
    expect(scene.truncated).toBe(true);
    expect(JSON.stringify(scene).length).toBeLessThanOrEqual(50000);
    expect(scene.objects.length).toBeGreaterThan(0);
    expect(scene.objects.length).toBeLessThan(900);
    expect(scene.objects[0]).toEqual(objects[0]);
  });

  it("emits an error when the start fails, without finishing anything", async () => {
    const s = setup([], { startBuild: vi.fn(async () => { throw new AiApiError("insufficient_credits", 402); }) });
    await runBuild({ prompt: "p", locale: "en", api: s.api, runtime, run: s.run, onEvent: s.onEvent });
    expect(s.events).toEqual([{ type: "error", code: "insufficient_credits" }]);
    expect(s.api.finishBuild).not.toHaveBeenCalled();
  });

  it("finishes as failed, best effort, when a later API call fails, and never rejects", async () => {
    const s = setup([turn(1, ["list_objects"])], {
      sendTurn: vi.fn(async () => { throw new AiApiError("network"); }),
      finishBuild: vi.fn(async () => { throw new AiApiError("network"); }),
    });
    await expect(runBuild({ prompt: "p", locale: "en", api: s.api, runtime, run: s.run, onEvent: s.onEvent })).resolves.toBeUndefined();
    expect(s.api.finishBuild).toHaveBeenCalledWith("b1", "failed");
    expect(s.events.at(-1)).toEqual({ type: "error", code: "network" });
  });
});
