/**
 * 3DnaKlik: the main site's tool page frames the editor at /?editor=1&resume=1. A bare /?editor=1 starts a new
 * design on every visit, so someone who comes back would face an empty plate and a growing list of untitled
 * designs. With resume=1 the design worked on last opens again; a first visit, with no design yet, still gets a
 * new one. An address that names a design (project=) is left alone.
 */
export function resumeProjectId(
  params: Pick<URLSearchParams, "get" | "has">,
  projects: readonly { id: string; updatedAt: number }[],
): string | null {
  if (params.get("editor") !== "1" || params.get("resume") !== "1" || params.has("project")) return null;
  let latest: { id: string; updatedAt: number } | null = null;
  for (const project of projects) {
    if (!latest || project.updatedAt > latest.updatedAt) latest = project;
  }
  return latest?.id ?? null;
}

/**
 * For the page: when a design is resumed, the address names it from then on (project=, no resume=), exactly as if
 * the visitor had opened that design, and the parameters to go on with are the rewritten ones.
 */
export function withResumedProject(
  params: URLSearchParams,
  projects: readonly { id: string; updatedAt: number }[],
  history: Pick<History, "replaceState">,
): URLSearchParams {
  const id = resumeProjectId(params, projects);
  if (!id) return params;
  const next = new URLSearchParams(params);
  next.delete("resume");
  next.set("project", id);
  history.replaceState(null, "", `/?${next.toString()}`);
  return next;
}
