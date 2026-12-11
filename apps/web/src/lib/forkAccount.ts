import { AiApiError, apiUrl, readAnswer, type BuildBalances } from "@/lib/forkAiClient";
import { MAIN_SITE_API } from "@/lib/forkAiConfig";
import type { AiLang } from "@/lib/forkAiStrings";

/**
 * 3DnaKlik fork: the visitor's 3dnaklik.si account as the AI panel needs it. Nothing runs at import time; the main
 * site is contacted only when the panel calls these functions.
 */

export type Session = { email: string; balances: BuildBalances; active: number };

/** The signed-in visitor, or null (401 / `unauthorized`). Any other failure throws AiApiError. */
export async function fetchSession(fetchFn: typeof fetch = fetch): Promise<Session | null> {
  let response: Response;
  try {
    response = await fetchFn(apiUrl("me"), { credentials: "include", headers: { accept: "application/json" } });
  } catch {
    throw new AiApiError("network", 0, null);
  }
  try {
    const me = await readAnswer<{ user?: { email?: string }; balances?: BuildBalances; active?: number }>(response);
    return { email: me.user?.email ?? "", balances: me.balances ?? { free_gpu: 0, paid: 0 }, active: me.active ?? 0 };
  } catch (error) {
    if (error instanceof AiApiError && (error.status === 401 || error.code === "unauthorized")) return null;
    throw error;
  }
}

/** The login page, which returns the visitor to the editor. `next` is fixed: no value of the page reaches it. */
export function signInUrl(lang: "sl" | "en"): string {
  return `${MAIN_SITE_API}/${lang}/login?next=${encodeURIComponent(`/${lang}/app/editor`)}`;
}

/** The popup page of the main site's sign-in with Google or Apple. */
export function popupSignInUrl(provider: "google" | "apple", lang: AiLang): string {
  return `${MAIN_SITE_API}/${lang}/login/editor?provider=${provider}`;
}

export function buyCreditsUrl(lang: "sl" | "en"): string {
  return `${MAIN_SITE_API}/${lang}/account/credits`;
}

const sameSession = (a: Session | null, b: Session | null) =>
  a?.email === b?.email && a?.balances.free_gpu === b?.balances.free_gpu && a?.balances.paid === b?.balances.paid;

/**
 * Re-reads the session when the tab gets focus or becomes visible (the visitor may have signed in or bought credits in
 * another tab), 500 ms after the last event, and calls `onChange` only when the email or the balances changed.
 * Returns the unsubscribe function. A failed read changes nothing.
 */
export function watchSession(onChange: (session: Session | null) => void, load: () => Promise<Session | null> = fetchSession, initial: Session | null = null): () => void {
  let last = initial;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let stopped = false;
  const refresh = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(async () => {
      timer = null;
      try {
        const now = await load();
        if (stopped || sameSession(last, now)) return;
        last = now;
        onChange(now);
      } catch {
        // offline or the site is down: keep what is shown
      }
    }, 500);
  };
  const onVisibility = () => {
    if (document.visibilityState === "visible") refresh();
  };
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
    window.removeEventListener("focus", refresh);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
