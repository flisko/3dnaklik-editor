/**
 * 3DnaKlik fork: where the AI panel's account and builds live (README "3DnaKlik fork", the AI panel).
 * The values come from apps/web/.env.production; Next puts NEXT_PUBLIC_* into the browser at build time, so every
 * name is spelled out in full here. Nothing in this file contacts a server.
 */

/** The main site's origin, without a trailing slash: the editor calls `${MAIN_SITE_API}/api/editor/...`. */
export const MAIN_SITE_API: string = (process.env.NEXT_PUBLIC_MAIN_SITE_API ?? "").trim().replace(/\/+$/, "");

/** Where signed download links of a finished generation point (a relative `/api/...` link is read against it). */
export const SLICER_BACKEND_URL: string = (process.env.NEXT_PUBLIC_SLICER_BACKEND_URL ?? "").trim().replace(/\/+$/, "");

/**
 * Whether the panel is offered at all: the static kill switch is on (`NEXT_PUBLIC_AI_PANEL=1`) and the main site is a
 * valid https address, or `http://localhost` / `127.0.0.1` in development. `settings` is for tests; the default reads
 * the build's own.
 */
export function aiPanelEnabled(settings: { panel?: string; api?: string; development?: boolean } = {}): boolean {
  const panel = settings.panel ?? process.env.NEXT_PUBLIC_AI_PANEL;
  const api = settings.api ?? MAIN_SITE_API;
  const development = settings.development ?? process.env.NODE_ENV === "development";
  if (panel !== "1") return false;
  let url: URL;
  try {
    url = new URL(api);
  } catch {
    return false;
  }
  if (url.protocol === "https:") return url.hostname !== "";
  return development && url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1");
}

/** The window event that opens the AI panel (the toolbar button, the command search). */
export const OPEN_AI_EVENT = "fork:open-ai";
/** The window event that opens the export window, where "Send to 3DnaKlik" is (the panel's "Order a print"). */
export const OPEN_EXPORT_EVENT = "fork:open-export";
/** The window event that clears the editor's selection while a build runs (no handles over the model). */
export const CLEAR_SELECTION_EVENT = "fork:clear-selection";
/** The window event that asks the editor to bring the whole model into view after a build step. */
export const FIT_VIEW_EVENT = "fork:fit-view";

/**
 * The panel's name for the toolbar button and the command search, in Slovenian or English as the panel itself
 * (lib/forkAiStrings.ts takes it from here). Kept apart so the editor's main code does not carry the panel's words.
 */
export function aiPanelName(language: string): string {
  return language === "sl" ? "Gradnja z AI" : "Build with AI";
}
