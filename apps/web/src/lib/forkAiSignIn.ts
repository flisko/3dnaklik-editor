import { fetchSession, popupSignInUrl, type Session } from "@/lib/forkAccount";
import type { AiLang } from "@/lib/forkAiStrings";

/** 3DnaKlik fork: opening the sign-in popup and waiting for the session it sets. Nothing runs at import time. */

export const SESSION_POLL_MS = 2500;
export const SESSION_WAIT_MAX_MS = 10 * 60 * 1000;
const FOCUS_RECHECK_MS = 300;

/** The digits of what was typed or pasted, the first 6. */
export function codeDigits(input: string): string {
  return input.replace(/\D/g, "").slice(0, 6);
}

/** Opens the sign-in page in a centred popup; when popups are blocked, in a new tab. */
export function openSignInPopup(provider: "google" | "apple", lang: AiLang, win: Window = window): { popup: Window | null; tab: boolean } {
  const url = popupSignInUrl(provider, lang);
  const width = 480;
  const height = 640;
  const left = Math.round(win.screenX + (win.outerWidth - width) / 2);
  const top = Math.round(win.screenY + (win.outerHeight - height) / 2);
  const popup = win.open(url, "dnk-signin", `popup,width=${width},height=${height},left=${left},top=${top}`);
  if (popup) return { popup, tab: false };
  win.open(url, "_blank", "noopener");
  return { popup: null, tab: true };
}

export type WaitForSessionOptions = {
  load?: () => Promise<Session | null>;
  onSignedIn: (session: Session) => void;
  onTimeout: () => void;
  intervalMs?: number;
  maxMs?: number;
  win?: Window;
};

/**
 * Polls for the session every `intervalMs` (and 300 ms after the window gets focus or becomes visible) until one
 * appears (`onSignedIn`, once) or `maxMs` passes (`onTimeout`, once). A failed load is ignored. Returns the stop function.
 */
export function waitForSession(options: WaitForSessionOptions): () => void {
  const { load = fetchSession, onSignedIn, onTimeout, intervalMs = SESSION_POLL_MS, maxMs = SESSION_WAIT_MAX_MS, win = window } = options;
  const doc = win.document ?? document;
  let stopped = false;
  let busy = false;
  let focusTimer: ReturnType<typeof setTimeout> | null = null;

  const check = async () => {
    if (stopped || busy) return;
    busy = true;
    try {
      const session = await load();
      if (stopped || !session) return;
      stop();
      onSignedIn(session);
    } catch {
      // offline or the site is down: keep waiting
    } finally {
      busy = false;
    }
  };
  const onFocus = () => {
    if (stopped) return;
    if (focusTimer) clearTimeout(focusTimer);
    focusTimer = setTimeout(() => {
      focusTimer = null;
      void check();
    }, FOCUS_RECHECK_MS);
  };
  const onVisible = () => {
    if (doc.visibilityState === "visible") onFocus();
  };
  const interval = setInterval(() => void check(), intervalMs);
  const deadline = setTimeout(() => {
    if (stopped) return;
    stop();
    onTimeout();
  }, maxMs);
  win.addEventListener("focus", onFocus);
  doc.addEventListener("visibilitychange", onVisible);

  function stop() {
    stopped = true;
    clearInterval(interval);
    clearTimeout(deadline);
    if (focusTimer) clearTimeout(focusTimer);
    win.removeEventListener("focus", onFocus);
    doc.removeEventListener("visibilitychange", onVisible);
  }
  return stop;
}
