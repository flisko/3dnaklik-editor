import { afterEach, describe, expect, it, vi } from "vitest";
import { registerCommandRunner, runEditorCommand } from "@/lib/forkEditorCommands";
import { AiApiError } from "@/lib/forkAiClient";
import { loadRuntime, resetRuntimeForTests } from "@/lib/forkAiRuntime";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  resetRuntimeForTests();
});

describe("editor commands", () => {
  it("rejects without a runner, passes the action and params, and unregisters", async () => {
    await expect(runEditorCommand("list_objects", {}, { timeoutMs: 100 })).rejects.toThrow("editor not ready");
    const runner = vi.fn(async (command) => ({ got: command.action, params: command.params }));
    const unregister = registerCommandRunner(runner);
    expect(await runEditorCommand("get_scene", { a: 1 }, { timeoutMs: 100 })).toEqual({ got: "get_scene", params: { a: 1 } });
    unregister();
    await expect(runEditorCommand("list_objects", {}, { timeoutMs: 100 })).rejects.toThrow("editor not ready");
  });

  it("passes a runner's error on", async () => {
    registerCommandRunner(async () => { throw new Error("boom"); });
    await expect(runEditorCommand("z", {}, { timeoutMs: 50 })).rejects.toThrow("boom");
  });

  it("never overlaps commands: a timed-out one is waited for, and a waiter that runs out of time is not started", async () => {
    vi.useFakeTimers();
    let running = 0;
    let max = 0;
    const started: string[] = [];
    const finish: Record<string, () => void> = {};
    registerCommandRunner(async (command) => {
      running += 1;
      max = Math.max(max, running);
      started.push(command.action);
      await new Promise<void>((resolve) => { finish[command.action] = resolve; });
      running -= 1;
      return command.action;
    });
    const slow = runEditorCommand("slow", {}, { timeoutMs: 50 }).catch((e) => e);
    await vi.advanceTimersByTimeAsync(60);
    expect((await slow).message).toBe("timed out after 50 ms");
    const next = runEditorCommand("next", {}, { timeoutMs: 1000 });
    const impatient = runEditorCommand("impatient", {}, { timeoutMs: 30 }).catch((e) => e);
    await vi.advanceTimersByTimeAsync(40);
    expect((await impatient).message).toBe("editor busy: the previous step is still running");
    expect(started).toEqual(["slow"]);
    finish.slow();
    await vi.advanceTimersByTimeAsync(1);
    expect(started).toEqual(["slow", "next"]);
    finish.next();
    expect(await next).toBe("next");
    await vi.advanceTimersByTimeAsync(1);
    expect(started).toEqual(["slow", "next"]); // the expired one never started
    expect(max).toBe(1);
  });
});

describe("runtime", () => {
  const runtime = { version: 1, toolset: "aaaaaaaaaaaaaaaa", tools: ["read_scene"], timeouts: {}, readOnlyTools: [], settings: {} };
  const serve = (pointer: unknown, file: unknown) => {
    const fetchMock = vi.fn(async (url: string) => new Response(JSON.stringify(url.endsWith("toolset.json") ? pointer : file)));
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  };

  it("loads the pointer with no-cache, then the runtime, and memoizes", async () => {
    const fetchMock = serve({ hash: "aaaaaaaaaaaaaaaa", runtime: "runtime-1.json" }, runtime);
    expect(await loadRuntime()).toEqual(runtime);
    await loadRuntime();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]).toEqual(["/ai/toolset.json", { cache: "no-cache" }]);
    expect(fetchMock.mock.calls[1][0]).toBe("/ai/runtime-1.json");
  });

  it("is toolset_unavailable on a hash mismatch, and tries again next time", async () => {
    serve({ hash: "bbbbbbbbbbbbbbbb", runtime: "runtime-1.json" }, runtime);
    await expect(loadRuntime()).rejects.toBeInstanceOf(AiApiError);
    await expect(loadRuntime()).rejects.toMatchObject({ code: "toolset_unavailable" });
    serve({ hash: "aaaaaaaaaaaaaaaa", runtime: "runtime-1.json" }, runtime);
    expect(await loadRuntime()).toEqual(runtime);
  });

  it("is toolset_unavailable for a runtime without its tool list, which would refuse every call", async () => {
    const { tools: _tools, ...listless } = runtime;
    serve({ hash: "aaaaaaaaaaaaaaaa", runtime: "runtime-1.json" }, listless);
    await expect(loadRuntime()).rejects.toMatchObject({ code: "toolset_unavailable" });
  });
});
