// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PROMPT_MAX } from "@/lib/forkAiChoices";
import { OPEN_AI_EVENT } from "@/lib/forkAiConfig";
import { aiDockStore, aiFrontDoorStore, aiRequestOf, openAiPanel, PENDING_KEY, PENDING_MAX_AGE_MS, hasPendingRequest, storePendingRequest, takePendingRequest, takeQueuedRequest } from "@/lib/forkAiHandoff";

function memory() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, String(value)),
    removeItem: (key: string) => void map.delete(key),
  };
}

afterEach(() => {
  aiDockStore.set({ open: false, building: false });
  aiFrontDoorStore.set(false);
});

describe("the hand-off to the AI dock", () => {
  it("takes a pending request once", () => {
    const storage = memory();
    storePendingRequest(storage, { prompt: "wall hook for a 2 kg bag", engine: "cad" }, 1_000);
    expect(JSON.parse(storage.map.get(PENDING_KEY)!)).toEqual({ prompt: "wall hook for a 2 kg bag", engine: "cad", at: 1_000 });
    expect(takePendingRequest(storage, 2_000)).toEqual({ prompt: "wall hook for a 2 kg bag", engine: "cad" });
    expect(storage.map.has(PENDING_KEY)).toBe(false);
    expect(takePendingRequest(storage, 2_000)).toBeNull();
  });

  it("ignores a stale, future, malformed or out-of-range request", () => {
    const at = 1_000_000;
    const stored = (value: unknown) => (typeof value === "string" ? value : JSON.stringify(value));
    const cases: [unknown, number][] = [
      [{ prompt: "wall hook", engine: "auto", at }, at + PENDING_MAX_AGE_MS + 1],
      [{ prompt: "wall hook", engine: "auto", at }, at - 1],
      ["{", at],
      [{ prompt: "wall hook", engine: "gpu", at }, at],
      [{ prompt: "ab", engine: "auto", at }, at],
      [{ prompt: "x".repeat(PROMPT_MAX + 1), engine: "auto", at }, at],
      [{ prompt: "wall hook", engine: "auto" }, at],
      [{ prompt: 42, engine: "auto", at }, at],
      ["null", at],
    ];
    for (const [value, now] of cases) {
      const storage = memory();
      storage.setItem(PENDING_KEY, stored(value));
      expect(takePendingRequest(storage, now), stored(value)).toBeNull();
      expect(storage.map.has(PENDING_KEY)).toBe(false);
    }
    // Exactly at the limit it still counts.
    const storage = memory();
    storage.setItem(PENDING_KEY, JSON.stringify({ prompt: "wall hook", engine: "mesh", at }));
    expect(takePendingRequest(storage, at + PENDING_MAX_AGE_MS)).toEqual({ prompt: "wall hook", engine: "mesh" });
  });

  it("never throws without storage or when storage refuses", () => {
    expect(takePendingRequest(null)).toBeNull();
    expect(() => storePendingRequest(null, { prompt: "wall hook", engine: "auto" })).not.toThrow();
    const refusing = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };
    expect(takePendingRequest(refusing)).toBeNull();
    expect(() => storePendingRequest(refusing, { prompt: "wall hook", engine: "auto" })).not.toThrow();
  });

  it("openAiPanel sends the request as the event detail", () => {
    const seen: Event[] = [];
    const listener = (event: Event) => seen.push(event);
    window.addEventListener(OPEN_AI_EVENT, listener);
    const request = { prompt: "wall hook for a 2 kg bag", engine: "auto" as const };
    openAiPanel(request);
    openAiPanel();
    window.removeEventListener(OPEN_AI_EVENT, listener);
    expect(seen).toHaveLength(2);
    expect(seen[0]).toBeInstanceOf(CustomEvent);
    expect((seen[0] as CustomEvent).detail).toEqual(request);
    expect((seen[1] as CustomEvent).detail).toBeNull();
  });

  it("keeps the last request sent for a dock that has not mounted yet, to be taken once", () => {
    const photo = new File([new Uint8Array([1])], "cat.jpg", { type: "image/jpeg" });
    takeQueuedRequest();
    // A plain open is no request: nothing is kept.
    openAiPanel();
    expect(takeQueuedRequest()).toBeNull();
    openAiPanel({ prompt: "wall hook for a 2 kg bag", engine: "auto" });
    openAiPanel({ prompt: "a cable clip", engine: "mesh", photo });
    expect(takeQueuedRequest()).toEqual({ prompt: "a cable clip", engine: "mesh", photo });
    expect(takeQueuedRequest()).toBeNull();
  });

  it("reads a request from an event's detail only when it is one", () => {
    const photo = new File([new Uint8Array([1])], "cat.jpg", { type: "image/jpeg" });
    expect(aiRequestOf({ prompt: "wall hook", engine: "cad" })).toEqual({ prompt: "wall hook", engine: "cad", photo: null });
    expect(aiRequestOf({ prompt: "", engine: "mesh", photo })).toEqual({ prompt: "", engine: "mesh", photo });
    expect(aiRequestOf(null)).toBeNull();
    expect(aiRequestOf(undefined)).toBeNull();
    expect(aiRequestOf({ prompt: "wall hook", engine: "gpu" })).toBeNull();
    expect(aiRequestOf({ prompt: 3, engine: "auto" })).toBeNull();
    expect(aiRequestOf({ prompt: "wall hook", engine: "auto", photo: "cat.jpg" })).toEqual({ prompt: "wall hook", engine: "auto", photo: null });
  });

  it("the dock store notifies subscribers", () => {
    const listener = vi.fn();
    const unsubscribe = aiDockStore.subscribe(listener);
    expect(aiDockStore.get()).toEqual({ open: false, building: false });
    const before = aiDockStore.get();
    aiDockStore.set({ open: true });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(aiDockStore.get()).toEqual({ open: true, building: false });
    // The same value is no change: no call, and the same object (useSyncExternalStore needs that).
    const now = aiDockStore.get();
    aiDockStore.set({ open: true });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(aiDockStore.get()).toBe(now);
    expect(now).not.toBe(before);
    aiDockStore.set({ building: true });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(aiDockStore.get()).toEqual({ open: true, building: true });
    unsubscribe();
    aiDockStore.set({ open: false });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("the front door store says whether the front door is on screen, and notifies on a change only", () => {
    const listener = vi.fn();
    const unsubscribe = aiFrontDoorStore.subscribe(listener);
    expect(aiFrontDoorStore.get()).toBe(false);
    aiFrontDoorStore.set(true);
    aiFrontDoorStore.set(true);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(aiFrontDoorStore.get()).toBe(true);
    unsubscribe();
    aiFrontDoorStore.set(false);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(aiFrontDoorStore.get()).toBe(false);
  });

  it("stays free of React and of any network code, for the landing and the front door", () => {
    const source = readFileSync("apps/web/src/lib/forkAiHandoff.ts", "utf8");
    const imports = [...source.matchAll(/^import\s+(type\s+)?[^;]*?from\s+"([^"]+)"/gm)].map((match) => ({ typeOnly: Boolean(match[1]), from: match[2] }));
    expect(imports.filter((entry) => !entry.typeOnly).map((entry) => entry.from).sort()).toEqual(["@/lib/forkAiChoices", "@/lib/forkAiConfig"]);
    expect(source).not.toMatch(/from\s+"react"|forkAiClient|forkAccount|fetch\(/);
  });
});

describe("peeking at the landing's request", () => {
  const store = (value: string | null) => {
    const removed: string[] = [];
    return { removed, getItem: () => value, removeItem: (key: string) => void removed.push(key) };
  };
  it("sees a request the dock would take, without taking it", () => {
    const fresh = store(JSON.stringify({ prompt: "wall hook for a bag", engine: "cad", at: Date.now() }));
    expect(hasPendingRequest(fresh)).toBe(true);
    expect(fresh.removed).toEqual([]);
  });
  it("sees none when there is none, or it is stale, malformed or too short", () => {
    expect(hasPendingRequest(null)).toBe(false);
    expect(hasPendingRequest(store(null))).toBe(false);
    expect(hasPendingRequest(store("{"))).toBe(false);
    expect(hasPendingRequest(store(JSON.stringify({ prompt: "hook", engine: "cad", at: 1 })))).toBe(false);
    expect(hasPendingRequest(store(JSON.stringify({ prompt: "x", engine: "cad", at: Date.now() })))).toBe(false);
  });
});
