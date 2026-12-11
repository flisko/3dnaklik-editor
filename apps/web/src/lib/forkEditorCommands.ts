/**
 * 3DnaKlik fork: the way from the AI panel to the open design. LayerlingEditor registers its `executeMcpCommand`
 * (through its ref, so the latest one runs) and the panel's tools call it here. executeMcpCommand takes
 * `{ id, action, params, createdAt }`, resolves with the command's answer and throws an Error with the message of a
 * failure; it applies no timeout of its own, so the timeout below is the only one.
 */

import type { LayerlingMcpCommand } from "@/lib/layerlingMcpProtocol";

export type EditorCommandRunner = (command: LayerlingMcpCommand) => Promise<unknown>;

let runner: EditorCommandRunner | null = null;
let counter = 0;

/** Returns the function that unregisters it (only if it is still the registered one). */
export function registerCommandRunner(fn: EditorCommandRunner): () => void {
  runner = fn;
  return () => {
    if (runner === fn) runner = null;
  };
}

/**
 * Runs one editor command. Rejects with "editor not ready" before a runner is registered, and with "timed out after N
 * ms" when the command takes longer; the command itself cannot be interrupted, so it may still finish later, and
 * later calls are not held up by it.
 */
export function runEditorCommand(action: string, params: Record<string, unknown>, options: { timeoutMs: number }): Promise<unknown> {
  const current = runner;
  if (!current) return Promise.reject(new Error("editor not ready"));
  counter += 1;
  const command = { id: `ai-${counter}`, action: action as LayerlingMcpCommand["action"], params, createdAt: Date.now() };
  return new Promise<unknown>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timed out after ${options.timeoutMs} ms`)), options.timeoutMs);
    let started: Promise<unknown>;
    try {
      started = current(command);
    } catch (error) {
      clearTimeout(timer);
      reject(error);
      return;
    }
    started.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}
