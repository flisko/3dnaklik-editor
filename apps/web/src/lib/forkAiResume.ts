/**
 * 3DnaKlik fork: a six-hour bridge for sign-in tabs of the old kind. The panel now signs in without leaving the editor
 * (ForkAiSignIn.tsx: a popup, or a code typed in the dock), and nothing starts a new-tab sign-in any more. Before that,
 * the panel's "Sign in or sign up" opened the main site's login in a new tab and noted the time in this browser; the
 * login's return page leads back to `/?editor=1&resume=1&lang=…`. A tab opened that way before the change, or a magic
 * link from it opened a while later, still comes back: for SIGN_IN_FRESH_MS after the noted time the panel opens again.
 * Once no such note is younger than that, this has nothing left to do.
 *
 * resume=1 is not the panel's alone: the main site's tool page and the receiving page link to the same address, so
 * that the design worked on last reopens (resumeParam.ts). The panel therefore opens by itself only with such a note;
 * any other resume=1 visit keeps the panel closed, and 3dnaklik.si is not contacted until it is opened by hand.
 *
 * page.tsx rewrites the address (dropping resume=) before the editor, and with it the panel, is loaded, so it notes
 * the parameter first with noteAiResume.
 */

/** Where the old new-tab sign-in noted when it started (read and cleared here; no code writes it any more). */
export const SIGN_IN_KEY = "3dnaklik.ai.signInStarted";
/** How long a started sign-in counts: a magic link may be opened a while later. */
export const SIGN_IN_FRESH_MS = 6 * 60 * 60 * 1000;

let resumeNoted = false;

const asksResume = (search: string) => {
  try {
    return new URLSearchParams(search).get("resume") === "1";
  } catch {
    return false;
  }
};

/** page.tsx, before it rewrites the address. */
export function noteAiResume(search: string): void {
  if (asksResume(search)) resumeNoted = true;
}

/** Signed in: the started sign-in is done. */
export function clearSignInStarted(storage: Pick<Storage, "removeItem"> | null | undefined): void {
  try {
    storage?.removeItem(SIGN_IN_KEY);
  } catch {
    // nothing kept, nothing to clear
  }
}

type ResumeWindow = {
  location: { search: string; pathname: string; hash: string };
  history: Pick<History, "replaceState" | "state">;
  localStorage?: Pick<Storage, "getItem" | "removeItem"> | null;
};

/**
 * Once, when the panel mounts: whether it opens by itself. Yes when resume=1 came with the address (noted by
 * page.tsx, or still in it) and a sign-in was started from the panel in this browser within SIGN_IN_FRESH_MS. Then
 * resume= leaves the address and the started sign-in is forgotten.
 */
export function takeAiResume(win: ResumeWindow, now = Date.now()): boolean {
  const inAddress = asksResume(win.location.search);
  const asked = resumeNoted || inAddress;
  resumeNoted = false;
  if (!asked) return false;
  let started = NaN;
  try {
    started = Number(win.localStorage?.getItem(SIGN_IN_KEY) ?? NaN);
  } catch {
    started = NaN;
  }
  if (!Number.isFinite(started) || now - started > SIGN_IN_FRESH_MS || now < started) return false;
  clearSignInStarted(win.localStorage);
  if (inAddress) {
    const params = new URLSearchParams(win.location.search);
    params.delete("resume");
    const query = params.toString();
    win.history.replaceState(win.history.state, "", `${win.location.pathname}${query ? `?${query}` : ""}${win.location.hash}`);
  }
  return true;
}

/** For tests. */
export function resetAiResumeForTests(): void {
  resumeNoted = false;
}
