/**
 * 3DnaKlik fork: whether an AI run (a build, a Meshy model on its way into the design) is working in the open design,
 * and what that changes in the editor's own words. The runs' steps go through the same commands as the local MCP
 * bridge (lib/forkEditorCommands.ts), whose notices say who did it: "Shelf arm added by MCP", "MCP grouped 5 objects".
 * During a run the visitor asked for, those notices say "AI" (components/workplane/useEditorNotice.ts); outside one the
 * bridge keeps its wording. Pure: no React, no network.
 */

/** The runs under way, one token each, so two runs never end each other's. */
const runs = new Set<object>();

/** Marks a run as started; the function it returns marks it as over (once: calling it again does nothing). */
export function beginAiRun(): () => void {
  const token = {};
  runs.add(token);
  return () => {
    runs.delete(token);
  };
}

/** Whether a build or a Meshy run is working in the open design now. */
export function aiRunActive(): boolean {
  return runs.size > 0;
}

/** The bridge's name as a word of its own: a shape named "MCPU" keeps its name. */
const MCP = /\bMCP\b/g;

/** An editor notice as it is shown: during an AI run its "MCP" reads "AI", otherwise it is unchanged. */
export function forkAiNotice(text: string): string {
  return aiRunActive() ? text.replace(MCP, "AI") : text;
}
