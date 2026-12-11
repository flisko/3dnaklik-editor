import { ENGINES, PROMPT_MAX, PROMPT_MIN, type Engine } from "@/lib/forkAiChoices";
import { OPEN_AI_EVENT } from "@/lib/forkAiConfig";

/**
 * 3DnaKlik fork: how a request reaches the AI dock (components/ForkAiPanel.tsx) from outside it, and what the outside
 * may know of the dock. The front door on an empty design hands its request over with an event; the landing page,
 * which leaves the page, through sessionStorage. Pure apart from those: no React and no network, since the landing
 * and the front door import it and must stay small and quiet (nothing here contacts 3dnaklik.si).
 */

export type AiRequest = { prompt: string; engine: Engine; photo?: File | null };

/**
 * The last request sent with openAiPanel, until a dock takes it: a Build pressed before the dock's lazy chunk has
 * mounted reaches no listener, and the dock takes it from here when it mounts. A mounted dock takes it on the event, so
 * it is never taken twice.
 */
let queued: (AiRequest & { photo: File | null }) | null = null;

/** Opens the dock; with a request it fills the composer and sends it, as the visitor's Build would. */
export function openAiPanel(request?: AiRequest): void {
  if (request) queued = { prompt: request.prompt, engine: request.engine, photo: request.photo ?? null };
  window.dispatchEvent(new CustomEvent(OPEN_AI_EVENT, { detail: request ?? null }));
}

/** The request openAiPanel left for the dock, once (the dock, when it mounts and on each open event). */
export function takeQueuedRequest(): (AiRequest & { photo: File | null }) | null {
  const request = queued;
  queued = null;
  return request;
}

const isEngine = (value: unknown): value is Engine => typeof value === "string" && (ENGINES as readonly string[]).includes(value);

/** The request an OPEN_AI_EVENT carries, or null (a plain Event, or a detail that is not one). */
export function aiRequestOf(detail: unknown): (AiRequest & { photo: File | null }) | null {
  if (!detail || typeof detail !== "object") return null;
  const { prompt, engine, photo } = detail as Record<string, unknown>;
  if (typeof prompt !== "string" || !isEngine(engine)) return null;
  return { prompt, engine, photo: typeof File !== "undefined" && photo instanceof File ? photo : null };
}

/** The landing's request, waiting for the editor it opens (never in the address). */
export const PENDING_KEY = "3dnaklik.ai.pendingRequest";
/** Older than this, a pending request is from another visit and is dropped. */
export const PENDING_MAX_AGE_MS = 10 * 60 * 1000;

export function storePendingRequest(storage: Pick<Storage, "setItem"> | null, request: { prompt: string; engine: Engine }, now = Date.now()): void {
  try {
    storage?.setItem(PENDING_KEY, JSON.stringify({ prompt: request.prompt, engine: request.engine, at: now }));
  } catch {
    // Without storage the editor opens with an empty dock.
  }
}

function parsePending(raw: string | null, now: number): { prompt: string; engine: Engine } | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const { prompt, engine, at } = value as Record<string, unknown>;
  if (typeof prompt !== "string" || !isEngine(engine) || typeof at !== "number" || !Number.isFinite(at)) return null;
  if (at > now || now - at > PENDING_MAX_AGE_MS) return null;
  if (prompt.trim().length < PROMPT_MIN || prompt.length > PROMPT_MAX) return null;
  return { prompt, engine };
}

/**
 * The pending request, once: the key is removed before anything is read from it, so a dock mounted again never takes
 * it twice. Null when there is none, or it is malformed, stale, from the future, of an unknown engine, or of a length
 * a build would refuse.
 */
export function takePendingRequest(storage: Pick<Storage, "getItem" | "removeItem"> | null, now = Date.now()): { prompt: string; engine: Engine } | null {
  if (!storage) return null;
  let raw: string | null;
  try {
    raw = storage.getItem(PENDING_KEY);
    storage.removeItem(PENDING_KEY);
  } catch {
    return null;
  }
  return parsePending(raw, now);
}

/** Whether a request the dock would take is waiting, without taking it (the front door stays shut for it). */
export function hasPendingRequest(storage: Pick<Storage, "getItem"> | null, now = Date.now()): boolean {
  if (!storage) return false;
  try {
    return parsePending(storage.getItem(PENDING_KEY), now) !== null;
  } catch {
    return false;
  }
}

export type AiDockState = { open: boolean; building: boolean };

let dockState: AiDockState = { open: false, building: false };
const dockListeners = new Set<() => void>();

/**
 * Whether the dock is open and whether something runs in it, for useSyncExternalStore (the front door hides while the
 * dock is open). The dock sets it; `get` keeps returning the same object until a value changes.
 */
export const aiDockStore = {
  subscribe(listener: () => void): () => void {
    dockListeners.add(listener);
    return () => {
      dockListeners.delete(listener);
    };
  },
  get(): AiDockState {
    return dockState;
  },
  set(partial: Partial<AiDockState>): void {
    const next = { ...dockState, ...partial };
    if (next.open === dockState.open && next.building === dockState.building) return;
    dockState = next;
    for (const listener of [...dockListeners]) listener();
  },
};

let frontDoorShown = false;
const frontDoorListeners = new Set<() => void>();

/**
 * Whether the front door (components/ForkAiFrontDoor.tsx) is on screen, for useSyncExternalStore: on a narrow screen
 * the toolbar's pill floats over the canvas, and gives way to it (components/ForkAiToolbarButton.tsx). The front door
 * sets it.
 */
export const aiFrontDoorStore = {
  subscribe(listener: () => void): () => void {
    frontDoorListeners.add(listener);
    return () => {
      frontDoorListeners.delete(listener);
    };
  },
  get(): boolean {
    return frontDoorShown;
  },
  set(shown: boolean): void {
    if (shown === frontDoorShown) return;
    frontDoorShown = shown;
    for (const listener of [...frontDoorListeners]) listener();
  },
};
