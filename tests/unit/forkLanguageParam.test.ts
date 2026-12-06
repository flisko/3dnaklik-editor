import { afterEach, describe, expect, it } from "vitest";
import { LANGUAGE_BOOT_SCRIPT, LANGUAGE_STORAGE_KEY, detectLanguage } from "@/lib/i18n";
import { adoptLanguageParam, languageFromSearch } from "@/lib/languageParam";

/*
 * 3DnaKlik fork: ?lang=<code> sets the language from the page that frames the editor, before anything is drawn,
 * and keeps it like a choice in the language menu (lib/languageParam.ts).
 */

type FakeStorage = { getItem: (key: string) => string | null; setItem: (key: string, value: string) => void; saved: Record<string, string> };

function storage(stored: string | null = null, refuses = false): FakeStorage {
  const saved: Record<string, string> = {};
  return {
    saved,
    getItem: (key) => (key in saved ? saved[key] : key === LANGUAGE_STORAGE_KEY ? stored : null),
    setItem: (key, value) => {
      if (refuses) throw new Error("QuotaExceededError");
      saved[key] = value;
    },
  };
}

/** Runs the head script as the browser would, and returns the page language it sets. */
function boot(search: string | null, store: FakeStorage, languages: string[] = ["en-US"]) {
  const documentElement = { lang: "en" };
  const location = search === null ? undefined : { search };
  new Function("document", "navigator", "localStorage", "location", LANGUAGE_BOOT_SCRIPT)(
    { documentElement },
    { languages, language: languages[0] },
    store,
    location,
  );
  return documentElement.lang;
}

describe("?lang= from the host page (3DnaKlik fork)", () => {
  it("reads any language the editor speaks, in any case, and nothing else", () => {
    expect(languageFromSearch("?lang=sl")).toBe("sl");
    expect(languageFromSearch("?editor=1&lang=EN")).toBe("en");
    expect(languageFromSearch("?lang=zh-CN")).toBe("zh-cn");
    expect(languageFromSearch("?lang=pt-br")).toBe("pt-br");
    expect(languageFromSearch("?lang=xx")).toBeNull();
    expect(languageFromSearch("?lang=")).toBeNull();
    expect(languageFromSearch("")).toBeNull();
    expect(languageFromSearch("?language=sl")).toBeNull();
  });

  it("sets the page language before paint and keeps it like a choice in the menu", () => {
    const store = storage();
    expect(boot("?lang=sl", store, ["de-DE"])).toBe("sl");
    expect(store.saved[LANGUAGE_STORAGE_KEY]).toBe("sl");
  });

  it("wins over a stored choice, as a new choice does", () => {
    const store = storage("de");
    expect(boot("?editor=1&lang=en", store, ["de-DE"])).toBe("en");
    expect(store.saved[LANGUAGE_STORAGE_KEY]).toBe("en");
  });

  it("ignores a code the editor does not speak", () => {
    const store = storage("de");
    expect(boot("?lang=xx", store, ["sl-SI"])).toBe("de");
    expect(store.saved).toEqual({});
    expect(boot("?lang=xx", storage(), ["sl-SI"])).toBe("sl");
  });

  it("still applies the language when the browser refuses storage", () => {
    expect(boot("?lang=sl", storage(null, true))).toBe("sl");
  });

  it("leaves the script as it was without an address (no location)", () => {
    expect(boot(null, storage(null), ["sl-SI"])).toBe("sl");
    expect(boot(null, storage("de"), ["en-US"])).toBe("de");
  });

  describe("detectLanguage", () => {
    const original = (globalThis as { window?: unknown }).window;
    afterEach(() => {
      (globalThis as { window?: unknown }).window = original;
    });

    function detect(search: string, store: FakeStorage, languages: string[] = ["en-US"]) {
      (globalThis as { window?: unknown }).window = { location: { search }, localStorage: store, navigator: { languages, language: languages[0] } };
      return detectLanguage();
    }

    it("takes the language from the address and keeps it", () => {
      const store = storage("de");
      expect(detect("?lang=sl", store)).toBe("sl");
      expect(store.saved[LANGUAGE_STORAGE_KEY]).toBe("sl");
    });

    it("falls back to the stored choice and the browser for an unknown code", () => {
      expect(detect("?lang=xx", storage("de"))).toBe("de");
      expect(detect("?lang=xx", storage(null), ["sl-SI"])).toBe("sl");
    });
  });

  it("keeps the language even when storage is refused (adoptLanguageParam)", () => {
    expect(adoptLanguageParam({ location: { search: "?lang=sl" }, localStorage: storage(null, true) }, LANGUAGE_STORAGE_KEY)).toBe("sl");
    expect(adoptLanguageParam({}, LANGUAGE_STORAGE_KEY)).toBeNull();
  });
});
