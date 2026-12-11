import { AiApiError } from "@/lib/forkAiClient";

/**
 * 3DnaKlik fork: the runtime file the browser needs to run Claude's tool calls (contract section 3): the toolset's
 * hash, its tool names, timeouts, read-only tools and the shape settings. `npm run guide` writes it into public/ai/.
 */

export type Runtime = {
  version: 1;
  toolset: string;
  /** Every tool name of the toolset, deferred ones included: the browser runs no other (ruling 24). */
  tools: string[];
  timeouts: Record<string, number>;
  readOnlyTools: string[];
  settings: {
    schema: Record<string, unknown>;
    kinds: string[];
    toolProperties: { create_shape: Record<string, unknown>; update_object: Record<string, unknown> };
  };
};

let loaded: Promise<Runtime> | null = null;

async function fetchJson(url: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

/** The pointer, then the runtime it names; checked and kept for the page. A failure is `toolset_unavailable`. */
export function loadRuntime(): Promise<Runtime> {
  if (!loaded) {
    loaded = (async () => {
      try {
        const pointer = (await fetchJson("/ai/toolset.json", { cache: "no-cache" })) as { hash?: string; runtime?: string };
        if (typeof pointer.hash !== "string" || typeof pointer.runtime !== "string" || !/^[\w.-]+$/.test(pointer.runtime)) throw new Error("bad pointer");
        const runtime = (await fetchJson(`/ai/${pointer.runtime}`)) as Runtime;
        if (runtime.version !== 1 || runtime.toolset !== pointer.hash) throw new Error("runtime does not match the toolset");
        // Without the list every call would be refused: a runtime that lacks it is unusable, so the page reloads.
        if (!Array.isArray(runtime.tools) || !runtime.tools.every((name) => typeof name === "string")) throw new Error("runtime has no tool list");
        return runtime;
      } catch (error) {
        throw new AiApiError("toolset_unavailable", 0, error instanceof Error ? error.message : null);
      }
    })();
    // A failure is not kept: the next call tries again.
    loaded.catch(() => {
      loaded = null;
    });
  }
  return loaded;
}

/** For tests. */
export function resetRuntimeForTests(): void {
  loaded = null;
}
