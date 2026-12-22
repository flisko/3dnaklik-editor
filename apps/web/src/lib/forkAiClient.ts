import { MAIN_SITE_API, SLICER_BACKEND_URL } from "@/lib/forkAiConfig";
import type { AiLang } from "@/lib/forkAiStrings";

/**
 * 3DnaKlik fork: the AI panel's API client for the main site's /api/editor/* (the contract's section 1). Every call
 * sends the visitor's session cookie (`credentials: 'include'`) and JSON; an error answer is `{ error: <code> }`, read
 * once. Nothing here runs at import time.
 */

export type ToolResult = {
  toolUseId: string;
  ok: boolean;
  content: string;
  image?: { mediaType: "image/jpeg" | "image/png"; data: string };
};

export type BuildBalances = { free_gpu: number; paid: number };

export type BuildTurn = {
  buildId: string;
  seq: number;
  text: string;
  toolCalls: { id: string; name: string; input: Record<string, unknown> }[];
  done: boolean;
  stopReason: "tool_use" | "end_turn" | "build_limit" | "refusal" | "error";
  status?: "done" | "cancelled" | "failed";
  charged?: boolean;
  balances?: BuildBalances;
};

export type FinishAnswer = { buildId: string; status: "done" | "cancelled" | "failed"; charged: boolean; balances: BuildBalances };
export type RouteAnswer = {
  route: "cad" | "mesh" | null;
  reason: string;
  refinedPrompt: string;
  /** Claude looked at the picture sent along; a backend that read the words alone does not say so. */
  photo?: boolean;
  /** With a picture of a part: the one size to ask for ("How long is the bracket, in mm?"), "" when none is needed. */
  measure?: string;
};
export type DownloadFormat = "glb" | "stl" | "obj" | "fbx" | "3mf" | "mtl" | "textures";

/**
 * A failed call: `code` is the server's word (`unauthorized`, `insufficient_credits`, `stale_seq`, ...) or `network`.
 * `retryAfterMs`: the answer's Retry-After, in milliseconds, when it named a number of seconds (the rate limiter's 429).
 */
export class AiApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly body: unknown;
  readonly retryAfterMs?: number;
  constructor(code: string, status = 0, body: unknown = null, retryAfterMs?: number) {
    super(code);
    this.name = "AiApiError";
    this.code = code;
    this.status = status;
    this.body = body;
    if (retryAfterMs !== undefined) this.retryAfterMs = retryAfterMs;
  }
}

/** The poll cadence and error backoff of the main site's studio. */
export const GENERATION_POLL_MS = { queued: 2000, running: 3000, error: 5000 } as const;
const MAX_POLL_ERRORS = 3;
/** The proxy's body limit is 4.5 MB on Vercel; the main site's client keeps photos at 4 MB. */
export const UPLOAD_MAX_BYTES = 4 * 1024 * 1024;
const UPLOAD_STEPS = [2048, 1600, 1280];
const TURN_RETRY_MS = [1000, 2000, 4000];
const FINISH_RETRY_MS = [1000, 2000, 4000];

export function apiUrl(path: string): string {
  return `${MAIN_SITE_API}/api/editor/${path}`;
}

/** Retry-After as milliseconds when it is a positive number of seconds (the form the main site's limiter sends). */
function retryAfter(response: Response): number | undefined {
  const raw = response.headers.get("retry-after");
  const seconds = raw === null ? Number.NaN : Number(raw.trim());
  return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : undefined;
}

/**
 * Reads the answer once and throws AiApiError for an error status. The main site's rate limiter answers 429 with a
 * sentence, not a code: any 429 without a code word reads as `rate_limited`, the contract's code for it.
 */
export async function readAnswer<T>(response: Response): Promise<T> {
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok) {
    const word = body && typeof body === "object" ? (body as { error?: unknown }).error : undefined;
    let code = typeof word === "string" ? word : `http_${response.status}`;
    if (response.status === 429 && !(typeof word === "string" && /^[a-z][a-z0-9_]*$/.test(word))) code = "rate_limited";
    throw new AiApiError(code, response.status, body, retryAfter(response));
  }
  return (body ?? {}) as T;
}

async function request<T>(path: string, init: RequestInit = {}, fetchFn: typeof fetch = fetch): Promise<T> {
  let response: Response;
  try {
    response = await fetchFn(apiUrl(path), { ...init, credentials: "include", headers: { accept: "application/json", ...(init.headers ?? {}) } });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new AiApiError("network", 0, null);
  }
  return readAnswer<T>(response);
}

function post<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
}

export const getPricing = () => request<unknown>("pricing");
export const routePrompt = (prompt: string, locale: "sl" | "en") => post<RouteAnswer>("editor-builds/route", { prompt, locale });
/** A picture sent with a build's request, as the backend takes it: JPEG or PNG, base64, at most BUILD_IMAGE_MAX_CHARS. */
export type BuildImage = { mediaType: "image/jpeg" | "image/png"; data: string };
export const startBuild = (input: { toolset: string; prompt: string; locale: "sl" | "en"; scene: unknown; image?: BuildImage }) => post<BuildTurn>("editor-builds", input);
/**
 * Ends a build the client stopped (`cancelled`) or could not go on with (`failed`). `partial` holds the results of the
 * calls of turn `seq` that ran (a prefix, in order); the server ignores them when `seq` is not its current one. It is
 * idempotent (a finished build answers with its final state), so a dropped connection, 429 or 5xx is tried again up
 * to three times, at 1, 2 and 4 s: a finish that never arrives leaves the build open until the server's idle close.
 */
export async function finishBuild(id: string, outcome: "cancelled" | "failed", partial?: { seq: number; toolResults: ToolResult[] }): Promise<FinishAnswer> {
  const body = partial && partial.toolResults.length > 0 ? { outcome, seq: partial.seq, toolResults: partial.toolResults } : { outcome };
  for (let failures = 0; ; failures += 1) {
    try {
      return await post<FinishAnswer>(`editor-builds/${id}/finish`, body);
    } catch (error) {
      const again = error instanceof AiApiError && (error.code === "network" || error.status === 429 || error.status >= 500);
      if (!again || failures >= FINISH_RETRY_MS.length) throw error;
      await abortableSleep(FINISH_RETRY_MS[failures]);
    }
  }
}
export const createGeneration = (body: Record<string, unknown>) => post<unknown>("generations", { ...body, source: "editor" });
export const getGeneration = (id: string) => request<GenerationLike>(`generations/${id}`);
export const printGeneration = (id: string) => post<{ fileId: string; quoteUrl: string }>(`generations/${id}/print`, {});

export type GenerationLike = { id: string; status: "queued" | "running" | "done" | "failed" | "cancelled"; [key: string]: unknown };

function abortableSleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException("aborted", "AbortError"));
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(new DOMException("aborted", "AbortError"));
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

const retryable = (error: unknown) => error instanceof AiApiError && (error.code === "network" || [502, 503, 504].includes(error.status));
const inProgress = (error: unknown) => error instanceof AiApiError && error.status === 409 && error.code === "turn_in_progress";
/**
 * The proxy's per-minute limiter: a 429 that names its wait in Retry-After. A 429 without one is a cap that a few
 * minutes do not lift (the backend's turns an hour, `daily_limit`), so it is final.
 */
const rateLimited = (error: unknown): error is AiApiError & { retryAfterMs: number } =>
  error instanceof AiApiError && error.status === 429 && error.retryAfterMs !== undefined;
/** The server is still computing the same turn (a dropped connection, a slow Claude): wait this long, this long in all. */
export const TURN_IN_PROGRESS_MS = 3000;
export const TURN_IN_PROGRESS_MAX_MS = 5 * 60 * 1000;

/**
 * One answer of the tool results of BuildTurn `seq`. A dropped connection, 502, 503 or 504 is retried up to three
 * times (1 s, 2 s, 4 s) with the same `seq`: the server answers a repeated seq with the stored turn. 409
 * `turn_in_progress` (the server still computes this turn) is retried every 3 s, and a 429 that carries Retry-After
 * (the proxy's per-minute limiter, ruling 23) after that wait, both within one window of 5 minutes of waiting, the last
 * wait cut to what is left of it. A 429 without Retry-After, `stale_seq` and `build_finished` are thrown as they are. `signal` only ends the waiting before a retry; a request
 * already in flight is never aborted, or the build would be left unknown.
 */
export async function sendTurn(id: string, body: { seq: number; toolResults: ToolResult[] }, signal?: AbortSignal): Promise<BuildTurn> {
  let failures = 0;
  let waited = 0;
  for (;;) {
    try {
      return await post<BuildTurn>(`editor-builds/${id}/turn`, body);
    } catch (error) {
      if (inProgress(error) || rateLimited(error)) {
        const left = TURN_IN_PROGRESS_MAX_MS - waited;
        if (left <= 0) throw error;
        const wait = Math.min(rateLimited(error) ? error.retryAfterMs : TURN_IN_PROGRESS_MS, left);
        waited += wait;
        await abortableSleep(wait, signal);
      } else if (retryable(error) && failures < TURN_RETRY_MS.length) {
        await abortableSleep(TURN_RETRY_MS[failures], signal);
        failures += 1;
      } else {
        throw error;
      }
    }
  }
}

export function pollGeneration(id: string, onUpdate: (generation: GenerationLike) => void, signal?: AbortSignal): Promise<GenerationLike> {
  return (async () => {
    let errors = 0;
    for (;;) {
      if (signal?.aborted) throw new DOMException("aborted", "AbortError");
      let generation: GenerationLike;
      try {
        generation = await getGeneration(id);
        errors = 0;
      } catch (error) {
        if (signal?.aborted || (error instanceof Error && error.name === "AbortError")) throw error;
        if (error instanceof AiApiError && (error.status === 404 || error.status === 400)) throw error;
        errors += 1;
        if (errors >= MAX_POLL_ERRORS) throw error;
        await abortableSleep(GENERATION_POLL_MS.error, signal);
        continue;
      }
      onUpdate(generation);
      if (["done", "failed", "cancelled"].includes(generation.status)) return generation;
      await abortableSleep(generation.status === "running" ? GENERATION_POLL_MS.running : GENERATION_POLL_MS.queued, signal);
    }
  })();
}

/** Re-encodes `file` as JPEG with its longest side at most `maxPx`; the default draws on a canvas, tests inject one. */
export type PhotoEncoder = (file: File, maxPx: number) => Promise<File>;

export const canvasPhotoEncoder: PhotoEncoder = async (file, maxPx) => {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const scale = Math.min(1, maxPx / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas_unavailable");
    // White matte: a transparent PNG would flatten to black otherwise.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) throw new Error("encode_failed");
    return new File([blob], "photo.jpg", { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
};

/** A photo of 4 MB or less goes up as it is; a larger one is re-encoded from the original at 2048, 1600, then 1280 px. */
export async function fitPhotoForUpload(file: File, encode: PhotoEncoder = canvasPhotoEncoder): Promise<File> {
  if (file.size <= UPLOAD_MAX_BYTES) return file;
  let smallest = file;
  for (const maxPx of UPLOAD_STEPS) {
    const candidate = await encode(file, maxPx);
    if (candidate.size < smallest.size) smallest = candidate;
    if (candidate.size <= UPLOAD_MAX_BYTES) return candidate;
  }
  throw new AiApiError("image_too_large", 413, { error: "image_too_large", bytes: smallest.size, limit: UPLOAD_MAX_BYTES });
}

/** The backend's limit for a build's picture, in base64 characters. */
export const BUILD_IMAGE_MAX_CHARS = 1_500_000;
/** Claude reads a picture best at up to 1568 px on its long side; the smaller steps only when that is still too large. */
const BUILD_IMAGE_STEPS = [1568, 1280, 1024];

async function base64Of(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

/**
 * A drawing or photo for a build, as `startBuild` sends it. Always re-encoded as JPEG (upright, without the camera's
 * metadata, any image the browser reads), smaller until it fits the backend's limit. Errors: photo_unreadable,
 * image_too_large.
 */
export async function photoForBuild(file: File, encode: PhotoEncoder = canvasPhotoEncoder, steps: readonly number[] = BUILD_IMAGE_STEPS): Promise<BuildImage> {
  for (const maxPx of steps) {
    let encoded: File;
    try {
      encoded = await encode(file, maxPx);
    } catch {
      throw new AiApiError("photo_unreadable", 0, null);
    }
    const data = await base64Of(encoded);
    if (data.length <= BUILD_IMAGE_MAX_CHARS) return { mediaType: "image/jpeg", data };
  }
  throw new AiApiError("image_too_large", 413, null);
}

/** Large enough to tell a bracket from a figurine and to read a drawing's sizes; the build gets the larger picture. */
const ROUTE_IMAGE_STEPS = [1024];

/**
 * The router for a picture, with or without words: which way fits what it shows, and the one size to ask for. Null when
 * the backend did not look at the picture (one from before it could): its answer would be about the words alone.
 */
export async function routePicture(file: File, prompt: string, locale: "sl" | "en", encode?: PhotoEncoder): Promise<RouteAnswer | null> {
  const image = await photoForBuild(file, encode, ROUTE_IMAGE_STEPS);
  const answer = await post<RouteAnswer>("editor-builds/route", { prompt, locale, image });
  return answer.photo === true ? answer : null;
}

/** Photo to 3D: the same fields and answer as the main site's `/api/app/upload`. */
export async function uploadPhoto(file: File, fields: Record<string, string> = {}, encode?: PhotoEncoder): Promise<unknown> {
  const fitted = await fitPhotoForUpload(file, encode);
  const form = new FormData();
  form.append("image", fitted, fitted.name || "photo.jpg");
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  return request<unknown>("upload", { method: "POST", body: form });
}

/** The address a signed download link names: an absolute one as it is, a relative `/api/...` one on the backend. */
export function resolveDownloadUrl(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `${SLICER_BACKEND_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

/** The file of a finished generation: a signed link, fetched without the cookies (the backend's CORS allows this site). */
export async function downloadGenerationFile(id: string, format: DownloadFormat, fetchFn: typeof fetch = fetch): Promise<{ bytes: ArrayBuffer; fileName: string }> {
  const answer = await post<{ url?: unknown }>(`generations/${id}/download-url`, { format });
  if (typeof answer.url !== "string" || answer.url === "") throw new AiApiError("download_url_missing", 502, answer);
  let response: Response;
  try {
    response = await fetchFn(resolveDownloadUrl(answer.url), { credentials: "omit" });
  } catch {
    throw new AiApiError("network", 0, null);
  }
  if (!response.ok) throw new AiApiError(`http_${response.status}`, response.status, null);
  const disposition = response.headers.get("content-disposition") ?? "";
  const named = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition)?.[1];
  return { bytes: await response.arrayBuffer(), fileName: named ? decodeURIComponent(named) : `${id}.${format}` };
}

/** Sign in without a popup: the main site mails a 6-digit code. Errors: invalid_email, rate_limited, send_failed. */
export const requestEmailCode = (email: string, locale: AiLang) => post<{ ok: true }>("auth/email", { email, locale });
/** Checks the code and sets the session cookie. Errors: code_invalid (body.attemptsLeft), code_expired, invalid_request, rate_limited, sign_in_failed. */
export const verifyEmailCode = (email: string, code: string) => post<{ ok: true }>("auth/verify", { email, code });
