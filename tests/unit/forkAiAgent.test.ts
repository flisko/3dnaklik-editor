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
    expect(s.api.finishBuild).toHaveBeenCalledWith("b1", "cancelled", { seq: 1, toolResults: [expect.objectContaining({ toolUseId: "c1-0" })] });
    expect(s.api.sendTurn).not.toHaveBeenCalled();
    expect(s.events.at(-1)).toMatchObject({ type: "done", status: "done", charged: true });
  });

  it("sends a drawing with the start, re-encoded as JPEG in base64; one that cannot be read starts nothing", async () => {
    const s = setup([turn(1, [], { done: true, status: "done", charged: false, balances, stopReason: "end_turn" })]);
    const drawing = new File([new Uint8Array([1])], "bracket.png", { type: "image/png" });
    const encodePhoto = vi.fn(async () => new File([new Uint8Array([104, 105])], "photo.jpg", { type: "image/jpeg" }));
    await runBuild({ prompt: "as drawn", locale: "sl", photo: drawing, encodePhoto, api: s.api, runtime, run: s.run, onEvent: s.onEvent });
    expect(encodePhoto).toHaveBeenCalledWith(drawing, 1568);
    expect(s.api.startBuild).toHaveBeenCalledWith({ toolset: runtime.toolset, prompt: "as drawn", locale: "sl", scene: { shapes: [] }, image: { mediaType: "image/jpeg", data: "aGk=" } });

    const broken = setup([]);
    await runBuild({ prompt: "as drawn", locale: "sl", photo: drawing, encodePhoto: async () => { throw new Error("decode"); }, api: broken.api, runtime, run: broken.run, onEvent: broken.onEvent });
    expect(broken.api.startBuild).not.toHaveBeenCalled();
    expect(broken.api.finishBuild).not.toHaveBeenCalled();
    expect(broken.events).toEqual([{ type: "error", code: "photo_unreadable" }]);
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

  it("names the open build when the start is refused with build_active (ruling 21), and finishes nothing itself", async () => {
    const s = setup([], { startBuild: vi.fn(async () => { throw new AiApiError("build_active", 409, { error: "build_active", buildId: "open-1" }); }) });
    await runBuild({ prompt: "p", locale: "en", api: s.api, runtime, run: s.run, onEvent: s.onEvent });
    expect(s.events).toEqual([{ type: "error", code: "build_active", activeBuildId: "open-1" }]);
    expect(s.api.finishBuild).not.toHaveBeenCalled();
    const older = setup([], { startBuild: vi.fn(async () => { throw new AiApiError("build_active", 409, { error: "build_active" }); }) });
    await runBuild({ prompt: "p", locale: "en", api: older.api, runtime, run: older.run, onEvent: older.onEvent });
    expect(older.events).toEqual([{ type: "error", code: "build_active" }]);
  });

  it("passes on what finishing a failed build cost, as the server answers (the charging rule applies to failures too)", async () => {
    const s = setup([turn(1, ["create_shape"])], {
      sendTurn: vi.fn(async () => { throw new AiApiError("network"); }),
      finishBuild: vi.fn(async () => ({ buildId: "b1", status: "done" as const, charged: true, balances })),
    });
    await runBuild({ prompt: "p", locale: "en", api: s.api, runtime, run: s.run, onEvent: s.onEvent });
    expect(s.api.finishBuild).toHaveBeenCalledWith("b1", "failed", { seq: 1, toolResults: [expect.objectContaining({ toolUseId: "c1-0", ok: true })] });
    expect(s.events.at(-1)).toEqual({ type: "error", code: "network", charged: true, balances });
  });

  it("a local failure sends the results of the calls that ran, as Stop does, so built geometry is charged", async () => {
    // Turn 1 is answered; turn 2's two calls run, then its sendTurn fails for good (503 mid-build, 429, network).
    const s = setup([turn(1, ["list_objects"]), turn(2, ["create_shape", "update_object"])]);
    s.api.sendTurn
      .mockImplementationOnce(async () => turn(2, ["create_shape", "update_object"]))
      .mockImplementationOnce(async () => { throw new AiApiError("editor_ai_off", 503); });
    s.api.finishBuild.mockImplementation(async () => ({ buildId: "b1", status: "done" as const, charged: true, balances }));
    await runBuild({ prompt: "p", locale: "en", api: s.api, runtime, run: s.run, onEvent: s.onEvent });
    expect(s.api.finishBuild).toHaveBeenCalledTimes(1);
    const [id, outcome, partial] = s.api.finishBuild.mock.calls[0];
    expect([id, outcome]).toEqual(["b1", "failed"]);
    // Turn 2's results, both of them, in order: never turn 1's, which the server already has.
    expect(partial.seq).toBe(2);
    expect(partial.toolResults.map((r: { toolUseId: string }) => r.toolUseId)).toEqual(["c2-0", "c2-1"]);
    expect(partial.toolResults.every((r: object) => !("mutated" in r))).toBe(true);
    expect(s.events.at(-1)).toEqual({ type: "error", code: "editor_ai_off", charged: true, balances });
  });

  it("finishes as failed, best effort, when a later API call fails, and never rejects", async () => {
    const s = setup([turn(1, ["list_objects"])], {
      sendTurn: vi.fn(async () => { throw new AiApiError("network"); }),
      finishBuild: vi.fn(async () => { throw new AiApiError("network"); }),
    });
    await expect(runBuild({ prompt: "p", locale: "en", api: s.api, runtime, run: s.run, onEvent: s.onEvent })).resolves.toBeUndefined();
    expect(s.api.finishBuild).toHaveBeenCalledWith("b1", "failed", { seq: 1, toolResults: [expect.objectContaining({ toolUseId: "c1-0" })] });
    expect(s.events.at(-1)).toEqual({ type: "error", code: "network" });
  });

  it("a Stop during the single call of a turn starts no new turn and sends that result", async () => {
    const controller = new AbortController();
    const s = setup([turn(1, ["create_shape"])]);
    const run = vi.fn(async (action: string) => {
      if (action === "create_shape") controller.abort();
      return {};
    });
    await runBuild({ prompt: "p", locale: "en", api: s.api, runtime, run, onEvent: s.onEvent, signal: controller.signal });
    expect(s.api.sendTurn).not.toHaveBeenCalled();
    expect(s.api.finishBuild).toHaveBeenCalledWith("b1", "cancelled", { seq: 1, toolResults: [expect.objectContaining({ toolUseId: "c1-0", ok: true })] });
    expect(s.events.at(-1)).toMatchObject({ type: "done", status: "cancelled" });
  });

  it("a Stop before any call sends no results; a Stop while the scene is read starts nothing", async () => {
    const early = new AbortController();
    const s = setup([turn(1, ["list_objects"])]);
    const run = vi.fn(async () => { early.abort(); return {}; });
    await runBuild({ prompt: "p", locale: "en", api: s.api, runtime, run, onEvent: s.onEvent, signal: early.signal });
    expect(s.api.startBuild).not.toHaveBeenCalled();
    expect(s.api.finishBuild).not.toHaveBeenCalled();
    expect(s.events).toEqual([{ type: "done", status: "cancelled", charged: false, text: "" }]);

    const late = new AbortController();
    const t = setup([turn(1, ["list_objects"])]);
    t.api.startBuild.mockImplementation(async () => { late.abort(); return turn(1, ["list_objects"]); });
    await runBuild({ prompt: "p", locale: "en", api: t.api, runtime, run: t.run, onEvent: t.onEvent, signal: late.signal });
    expect(t.api.finishBuild).toHaveBeenCalledWith("b1", "cancelled", { seq: 1, toolResults: [] }) // the client sends no seq for an empty list;
  });

  it("a Stop during a sendTurn wait is a cancel with the server's status, not a failure", async () => {
    const controller = new AbortController();
    const s = setup([turn(1, ["list_objects"])], {
      sendTurn: vi.fn(async () => { throw new DOMException("aborted", "AbortError"); }),
      finishBuild: vi.fn(async () => ({ buildId: "b1", status: "done" as const, charged: true, balances })),
    });
    await runBuild({ prompt: "p", locale: "en", api: s.api, runtime, run: s.run, onEvent: s.onEvent, signal: controller.signal });
    expect(s.api.finishBuild).toHaveBeenCalledTimes(1);
    expect(s.api.finishBuild).toHaveBeenCalledWith("b1", "cancelled", { seq: 1, toolResults: [expect.anything()] });
    expect(s.events.at(-1)).toMatchObject({ type: "done", status: "done", charged: true });
  });

  it("a cancel that still fails after the client's retries is reported as it is, never as failed", async () => {
    const always = vi.fn(async () => { throw new AiApiError("network"); });
    const t = setup([turn(1, ["list_objects"])], { finishBuild: always });
    const again = new AbortController();
    await runBuild({ prompt: "p", locale: "en", api: t.api, runtime, run: async (a: string) => { if (a !== "get_scene") again.abort(); return {}; }, onEvent: t.onEvent, signal: again.signal });
    // finishBuild does the retrying (forkAiClient); the loop asks once.
    expect(always).toHaveBeenCalledTimes(1);
    expect(always.mock.calls[0][1]).toBe("cancelled");
    expect(t.events.at(-1)).toEqual({ type: "error", code: "network" });
  });
});
