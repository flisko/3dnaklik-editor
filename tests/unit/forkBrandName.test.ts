import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BRAND_REWRITES, ENGLISH_ELSEWHERE, UPSTREAM_SENTENCES, brandText, unbranded } from "@/lib/brandName";
import { LANGUAGES, type Language } from "@/lib/languages";
import { MESSAGES_EN, type MessageKey } from "@/lib/messages.en";
import { MESSAGES_SL } from "@/lib/messages.sl";
import { translate } from "@/lib/i18n";

/*
 * 3DnaKlik fork: the product name is put in by translate() (lib/brandName.ts), not written into the catalogues.
 * These tests keep that true when upstream changes its sentences: a fragment we reword that is gone, or a new English
 * or Slovenian sentence naming the program that has no wording of ours yet, fails here.
 */

const CATALOGUES: Partial<Record<Language, Partial<Record<MessageKey, string>>>> = { en: MESSAGES_EN, sl: MESSAGES_SL };
const lib = path.resolve(__dirname, "../../apps/web/src/lib");
for (const file of readdirSync(lib)) {
  const match = /^messages\.([a-z-]+)\.ts$/.exec(file);
  if (match && !CATALOGUES[match[1] as Language]) {
    const module: Record<string, unknown> = await import(path.join(lib, file));
    CATALOGUES[match[1] as Language] = Object.values(module).find((value) => value && typeof value === "object") as Partial<Record<MessageKey, string>>;
  }
}

/** The program's name as a word in a sentence: what a visitor must not read, outside an address or an identifier. */
const NAME_AS_WORD = /(?<![\p{L}\p{N}_./@:])layerling(?![_/]|[.:][\p{L}\p{N}])/iu;
/** Sentences that keep "layerling" on purpose in English and Slovenian: they credit or name upstream. */
const NAMES_UPSTREAM_ON_PURPOSE = new Set<MessageKey>(["welcome.switchImport", "welcome.groupAiBody", "welcome.localBody", "welcome.videosTitle"]);
/** "layerling" only as an MCP tool name: nothing to rename. */
const IDENTIFIER_ONLY = new Set<MessageKey>(["error.historyViewOpen"]);

describe("the product name in the interface (3DnaKlik fork)", () => {
  it("knows every catalogue", () => {
    expect(Object.keys(CATALOGUES).sort()).toEqual([...LANGUAGES].sort());
  });

  for (const language of ["en", "sl"] as const) {
    it(`${language}: every fragment we reword is still in upstream's sentence`, () => {
      const gone: string[] = [];
      for (const [key, rewrite] of Object.entries(BRAND_REWRITES[language]) as [MessageKey, readonly (readonly [string, string])[]][]) {
        const sentence = CATALOGUES[language]?.[key] ?? MESSAGES_EN[key];
        for (const [upstream] of rewrite) if (!sentence?.includes(upstream)) gone.push(`${key}: "${upstream}"`);
      }
      expect(gone).toEqual([]);
    });

    it(`${language}: every sentence that names the program has a wording of ours or is about upstream`, () => {
      const catalogue = CATALOGUES[language]!;
      const missing = (Object.keys(MESSAGES_EN) as MessageKey[]).filter((key) => {
        const sentence = catalogue[key] ?? MESSAGES_EN[key];
        if (!/layerling/i.test(sentence)) return false;
        return !BRAND_REWRITES[language][key] && !UPSTREAM_SENTENCES.has(key) && !IDENTIFIER_ONLY.has(key);
      });
      expect(missing, "add a rewrite to lib/brandName.ts").toEqual([]);
    });

    it(`${language}: no sentence reads "layerling" except the ones that credit upstream`, () => {
      const leaks = (Object.keys(MESSAGES_EN) as MessageKey[]).filter((key) => {
        if (UPSTREAM_SENTENCES.has(key) || NAMES_UPSTREAM_ON_PURPOSE.has(key)) return false;
        return NAME_AS_WORD.test(brandText(language, key, CATALOGUES[language]?.[key] ?? MESSAGES_EN[key]));
      });
      expect(leaks).toEqual([]);
    });

    it(`${language}: a rewrite keeps the sentence's placeholders`, () => {
      const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
      for (const key of Object.keys(BRAND_REWRITES[language]) as MessageKey[]) {
        const sentence = CATALOGUES[language]?.[key] ?? MESSAGES_EN[key];
        expect(placeholders(brandText(language, key, sentence)), key).toEqual(placeholders(sentence));
      }
    });
  }

  it("names the editor in the header's tagline and the home link, in English and Slovenian", () => {
    expect(translate("en", "brand.tagline")).toBe("Free 3D CAD for 3D printing — order the print in one click");
    expect(brandText("sl", "brand.tagline", MESSAGES_SL["brand.tagline"]!)).toBe("Brezplačno 3D-modeliranje za 3D tisk — tisk naročiš z enim klikom");
    expect(translate("en", "brand.home")).toBe("3DnaKlik 3D Editor home");
    expect(translate("en", "newVersion.title")).toBe("A new version of the 3DnaKlik 3D Editor is ready");
    expect(brandText("sl", "newVersion.title", MESSAGES_SL["newVersion.title"]!)).toBe("Nova različica 3DnaKlik 3D urejevalnika je pripravljena");
  });

  it("leaves upstream's donation ask and its community tool's name as they are", () => {
    expect(translate("en", "dashboard.sponsor")).toBe(MESSAGES_EN["dashboard.sponsor"]);
    expect(translate("en", "supportNudge.body")).toBe(MESSAGES_EN["supportNudge.body"]);
    expect(translate("en", "welcome.switchImportLink")).toBe("Export to layerling");
  });

  it("every other language: the name is renamed, also with a case ending, and addresses and identifiers are not", () => {
    const renamed = (text: string) => brandText("cs", "status.importZipEmpty", text);
    expect(renamed("Otevřete layerling znovu.")).toBe("Otevřete 3DnaKlik znovu.");
    expect(renamed("Nová verze layerlingu.")).toBe("Nová verze 3DnaKliku.");
    expect(renamed("Layerling ist da")).toBe("3DnaKlik ist da");
    expect(renamed("LAYERLING\nJE")).toBe("3DNAKLIK\nJE");
    expect(renamed("ein layerling-Entwurf")).toBe("ein 3DnaKlik-Entwurf");
    expect(renamed("layerling'in dosyası")).toBe("3DnaKlik'in dosyası");
    expect(renamed("ש-layerling")).toBe("ש-3DnaKlik");
    expect(renamed("auf layerling.com und https://github.com/henmedia/layerling")).toBe("auf layerling.com und https://github.com/henmedia/layerling");
    expect(renamed("(layerling_set_history_view) layerling:hello paypal@layerling.com")).toBe("(layerling_set_history_view) layerling:hello paypal@layerling.com");
  });

  it("every language: no sentence reads the old name, except the ones about upstream", () => {
    const leaks: string[] = [];
    for (const language of LANGUAGES) {
      const catalogue = CATALOGUES[language]!;
      for (const key of Object.keys(MESSAGES_EN) as MessageKey[]) {
        if (UPSTREAM_SENTENCES.has(key) || NAMES_UPSTREAM_ON_PURPOSE.has(key)) continue;
        const text = brandText(language, key, catalogue[key] ?? MESSAGES_EN[key]);
        if (NAME_AS_WORD.test(text)) leaks.push(`${language} ${key}: ${text}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  it("a sentence that gives upstream's address as this site's reads our English elsewhere", () => {
    for (const key of ENGLISH_ELSEWHERE as ReadonlySet<MessageKey>) {
      const german = CATALOGUES.de![key]!;
      expect(brandText("de", key, german)).toBe(translate("en", key));
      expect(brandText("de", key, german)).toContain("tools.3dnaklik.si");
    }
  });

  it("a language without its own sentence shows our English wording", () => {
    expect(brandText("fi", "crash.title", MESSAGES_EN["crash.title"])).toBe("The 3DnaKlik 3D Editor ran into an error");
  });

  it("finds the catalogue's sentence behind a renamed one", () => {
    expect(unbranded("3DnaKlik zatvorio je 3DNAKLIK")).toBe("layerling zatvorio je LAYERLING");
  });
});
