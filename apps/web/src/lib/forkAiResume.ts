/**
 * 3DnaKlik fork: back from signing in. The panel's "Sign in or sign up" opens the main site's login in a new tab; its
 * return page leads back to `/?editor=1&resume=1&lang=…`, and the AI panel opens again there.
 *
 * resume=1 is not the panel's alone: the main site's tool page and the receiving page link to the same address, so
 * that the design worked on last reopens (resumeParam.ts). The panel therefore opens by itself only when this browser
 * started a sign-in from the panel not long ago; any other resume=1 visit keeps the panel closed, and 3dnaklik.si is
 * not contacted until it is opened by hand.
 *
 * page.tsx rewrites the address (dropping resume=) before the editor, and with it the panel, is loaded, so it notes
 * the parameter first with noteAiResume.
 */

const SIGN_IN_KEY = "3dnaklik.ai.signInStarted";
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

/** The panel's sign-in button: this browser is on its way to sign in. */
export function markSignInStarted(storage: Pick<Storage, "setItem"> | null | undefined, now = Date.now()): void {
  try {
    storage?.setItem(SIGN_IN_KEY, String(now));
  } catch {
    // Without storage the panel is opened by hand after the return.
  }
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
