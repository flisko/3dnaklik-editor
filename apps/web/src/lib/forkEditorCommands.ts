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

/** The end of the line of commands: a command starts only when the one before it has settled (they never overlap). */
let tail: Promise<unknown> = Promise.resolve();

/**
 * Runs one editor command. Rejects with "editor not ready" before a runner is registered. Commands run one after the
 * other: a later one waits for the earlier one to settle, and that wait counts inside its own timeout. When the time
 * runs out while it still waits, it is not started and rejects with "editor busy: the previous step is still running";
 * when its own command is the slow one, with "timed out after N ms" (the command cannot be interrupted, and the next
 * one waits for it).
 */
export function runEditorCommand(action: string, params: Record<string, unknown>, options: { timeoutMs: number }): Promise<unknown> {
  const current = runner;
  if (!current) return Promise.reject(new Error("editor not ready"));
  counter += 1;
  const command = { id: `ai-${counter}`, action: action as LayerlingMcpCommand["action"], params, createdAt: Date.now() };
  const previous = tail;
  let started = false;
  let expired = false;
  let expire: () => void = () => undefined;
  const execution = previous.then(() => {
    if (expired) return undefined;
    started = true;
    return current(command);
  });
  // The next command waits for this one to settle, not for its timeout.
  tail = execution.then(
    () => undefined,
    () => undefined,
  );
  return new Promise<unknown>((resolve, reject) => {
    const timer = setTimeout(() => {
      expired = true;
      reject(new Error(started ? `timed out after ${options.timeoutMs} ms` : "editor busy: the previous step is still running"));
    }, options.timeoutMs);
    expire = () => clearTimeout(timer);
    execution.then(
      (value) => {
        expire();
        resolve(value);
      },
      (error) => {
        expire();
        reject(error);
      },
    );
  });
}
