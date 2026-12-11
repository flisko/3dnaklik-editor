import { AiApiError, type BuildBalances, type GenerationLike } from "@/lib/forkAiClient";
import { MAIN_SITE_API } from "@/lib/forkAiConfig";
import { meshFormat } from "@/lib/forkAiChoices";
import type { RunCommand } from "@/lib/forkAiTools";

/**
 * 3DnaKlik fork: the AI panel's Meshy results on their way into the open design, and the way to their print. A
 * finished generation is downloaded (STL, else 3MF) and imported with the editor's own import_file command, as the
 * import window would; "Order a print" pins it on the main site, which answers the quote's address.
 */

/** import_file can take a while on a large mesh. */
export const IMPORT_TIMEOUT_MS = 60_000;

/** A create's answer (`{ generation, thread, balances }`, the same for the upload): the generation and the balances. */
export function createdGeneration(answer: unknown): { generation: GenerationLike; balances?: BuildBalances } {
  const body = (answer && typeof answer === "object" ? answer : {}) as { generation?: GenerationLike; balances?: BuildBalances };
  if (!body.generation || typeof body.generation.id !== "string") throw new AiApiError("bad_answer", 502, answer);
  return { generation: body.generation, ...(body.balances ? { balances: body.balances } : {}) };
}

/** Base64 of the bytes, in pieces small enough for the argument list of String.fromCharCode. */
export function bytesToBase64(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (let start = 0; start < view.length; start += 0x8000) {
    binary += String.fromCharCode(...view.subarray(start, start + 0x8000));
  }
  return btoa(binary);
}

/** A file name for the imported body: the first words of the description, or of the photo's name. */
export function meshFileName(source: string, format: string): string {
  const base = source
    .replace(/\.[a-z0-9]+$/i, "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 5)
    .join("-")
    .toLowerCase()
    .slice(0, 40);
  return `${base || "ai-model"}.${format}`;
}

type ImportApi = {
  download: (id: string, format: "stl" | "3mf") => Promise<{ bytes: ArrayBuffer }>;
  run: RunCommand;
};

/** Downloads a finished generation and imports it into the open design; the ids of the bodies it brought. */
export async function importGeneration(generation: GenerationLike, source: string, api: ImportApi): Promise<string[]> {
  const format = meshFormat(generation.formats);
  const { bytes } = await api.download(generation.id, format);
  const answer = (await api.run("import_file", { fileName: meshFileName(source, format), base64: bytesToBase64(bytes) }, { timeoutMs: IMPORT_TIMEOUT_MS })) as {
    imported?: { id?: unknown }[];
  } | null;
  return (answer?.imported ?? []).map((body) => body.id).filter((id): id is string => typeof id === "string");
}

/** The quote's address as the main site answers it: absolute as it is, a path on the main site. */
export function quoteHref(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `${MAIN_SITE_API}${url.startsWith("/") ? "" : "/"}${url}`;
}

/**
 * A new tab opened on the click itself (a tab opened after a wait is blocked by most browsers), pointed at the
 * address once it is known. Null when the browser refused it.
 */
export function openPendingTab(win: Pick<Window, "open">): { go: (url: string) => void; close: () => void } | null {
  const tab = win.open("about:blank", "_blank");
  if (!tab) return null;
  try {
    // The page it shows must not reach back into the editor (as rel=noopener would).
    tab.opener = null;
  } catch {
    // a browser that refuses: the page is the operator's own quote page
  }
  return {
    go: (url) => tab.location.replace(url),
    close: () => tab.close(),
  };
}
