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

  it("times out without blocking later calls, and passes errors on", async () => {
    vi.useFakeTimers();
    let first = true;
    const unregister = registerCommandRunner(async () => {
      if (first) {
        first = false;
        return new Promise(() => undefined);
      }
      return "ok";
    });
    const slow = runEditorCommand("x", {}, { timeoutMs: 50 }).catch((e) => e);
    await vi.advanceTimersByTimeAsync(60);
    expect((await slow).message).toBe("timed out after 50 ms");
    expect(await runEditorCommand("y", {}, { timeoutMs: 50 })).toBe("ok");
    unregister();
    registerCommandRunner(async () => { throw new Error("boom"); });
    await expect(runEditorCommand("z", {}, { timeoutMs: 50 })).rejects.toThrow("boom");
  });
});

describe("runtime", () => {
  const runtime = { version: 1, toolset: "aaaaaaaaaaaaaaaa", timeouts: {}, readOnlyTools: [], settings: {} };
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
});
