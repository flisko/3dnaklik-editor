import { isLanguage, type Language } from "@/lib/languages";

/**
 * 3DnaKlik fork: `?lang=<code>` in the address sets the interface language, so a page that frames the editor (or a
 * link to it) opens it in the visitor's language. It counts as a choice in the language menu: it is kept in the same
 * place, and the next visit without the parameter opens in it too. A code the editor does not speak is ignored.
 * The head script (LANGUAGE_BOOT_SCRIPT) applies it before anything is drawn; detectLanguage() reads it as well, for
 * a browser that refuses storage.
 *
 * The Slovenian start page's address, /sl/ (app/sl/page.tsx, lib/forkLanding.ts), asks for Slovenian the same way,
 * unless the query names a language of its own.
 */
export const LANGUAGE_PARAM = "lang";

/** The language a query string asks for, or null for none or one the editor does not speak. */
export function languageFromSearch(search: string): Language | null {
  let asked: string | null = null;
  try {
    asked = new URLSearchParams(search).get(LANGUAGE_PARAM);
  } catch {
    return null;
  }
  const code = asked?.trim().toLowerCase() ?? "";
  return isLanguage(code) ? code : null;
}

/** The language a path asks for: Slovenian for the Slovenian start page, else null. */
export function languageFromPath(pathname: string): Language | null {
  return /^\/sl(?:\/|$)/.test(pathname) ? "sl" : null;
}

/** For detectLanguage(): the language the address asks for, kept like a choice in the menu; null for none. */
export function adoptLanguageParam(
  target: { location?: { search?: string; pathname?: string }; localStorage?: Pick<Storage, "setItem"> },
  storageKey: string,
): Language | null {
  const language = languageFromSearch(target.location?.search ?? "") ?? languageFromPath(target.location?.pathname ?? "");
  if (!language) return null;
  try {
    target.localStorage?.setItem(storageKey, language);
  } catch {
    // A browser that refuses storage still gets the language for this visit.
  }
  return language;
}

/**
 * The same, as a piece of the head script. It runs after the stored choice was read and before the browser's
 * languages are: `m` maps every language code the editor speaks to its lang attribute, `l` is the language found so
 * far. Its own try keeps a missing `location` (the script's tests) or a refused storage from stopping the rest.
 */
export function languageParamBootScript(storageKey: string): string {
  return `try{var q=new URLSearchParams(location.search).get(${JSON.stringify(LANGUAGE_PARAM)});q=q&&q.trim().toLowerCase();if(!(q&&Object.prototype.hasOwnProperty.call(m,q))&&/^\\/sl(?:\\/|$)/.test(location.pathname))q="sl";if(q&&Object.prototype.hasOwnProperty.call(m,q)){l=q;try{localStorage.setItem(${JSON.stringify(storageKey)},q)}catch(e){}}}catch(e){}`;
}
