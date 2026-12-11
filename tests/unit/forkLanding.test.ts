import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ForkLandingHero, ForkStaticStart, PageLanguageProvider } from "@/components/ForkLanding";
import { LANGUAGE_BOOT_SCRIPT, LANGUAGE_STORAGE_KEY } from "@/lib/i18n";
import {
  HERO_VIDEO,
  LANDING_COPY,
  LANDING_META,
  START_BOOT_SCRIPT,
  isSlovenianStartPath,
  landingLanguage,
  landingStructuredData,
  startPathFor,
} from "@/lib/forkLanding";
import { landingMetadata } from "@/lib/forkLandingMeta";
import { START_VIEW_KEY, resetStartViewForTests, showDesigns, startView } from "@/lib/forkStartView";
import { adoptLanguageParam, languageFromPath } from "@/lib/languageParam";
import { guidePageIndexed, guideRobotsMeta, indexedAlternates, sitemapPages } from "../../scripts/guide-brand.mjs";
import { readTutorials, renderTutorialList, renderTutorialPage, tutorialSitemapEntries, quoteLink } from "../../scripts/build-tutorials.mjs";
import { slovenianPage } from "../../scripts/fork-export-pages.mjs";
import { loadMessages } from "../../scripts/build-guide.mjs";

/*
 * 3DnaKlik fork: the start page as a landing page in English (/) and Slovenian (/sl/), open to search, and the
 * tutorials (README "3DnaKlik fork", "Start page and search").
 */

const root = path.resolve(__dirname, "../..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

type Attributes = Record<string, string>;

/** Runs both head scripts as the browser would: the language first, then what the visit shows. */
function boot({
  href,
  stored = null,
  languages = ["en-US"],
  designs = null,
  session = null,
  standalone = false,
}: {
  href: string;
  stored?: string | null;
  languages?: string[];
  designs?: string | null;
  session?: string | null;
  standalone?: boolean;
}) {
  const attributes: Attributes = {};
  const documentElement = { lang: "en", setAttribute: (name: string, value: string) => (attributes[name] = value) };
  const saved: Record<string, string> = {};
  const localStorage = {
    getItem: (key: string) => (key in saved ? saved[key] : key === LANGUAGE_STORAGE_KEY ? stored : key === "layerling.projects" ? designs : null),
    setItem: (key: string, value: string) => (saved[key] = value),
  };
  const sessionStorage = { getItem: (key: string) => (key === START_VIEW_KEY ? session : null) };
  const matchMedia = (query: string) => ({ matches: standalone && query.includes("(display-mode: standalone)") });
  const url = new URL(href);
  let replacedWith: string | null = null;
  const location = { href: url.href, search: url.search, pathname: url.pathname, hash: url.hash, replace: (to: string) => (replacedWith = to) };
  new Function("document", "navigator", "localStorage", "sessionStorage", "matchMedia", "location", LANGUAGE_BOOT_SCRIPT + ";" + START_BOOT_SCRIPT)(
    { documentElement },
    { languages, language: languages[0] },
    localStorage,
    sessionStorage,
    matchMedia,
    location,
  );
  return { lang: documentElement.lang, start: attributes["data-start"] ?? null, replacedWith, saved };
}

describe("the start page's addresses and language (3DnaKlik fork)", () => {
  it("knows / as English and /sl/ as Slovenian, every other language reading English", () => {
    expect(landingLanguage("sl")).toBe("sl");
    expect(landingLanguage("de")).toBe("en");
    expect(landingLanguage(undefined)).toBe("en");
    expect(isSlovenianStartPath("/sl/")).toBe(true);
    expect(isSlovenianStartPath("/sl")).toBe(true);
    expect(isSlovenianStartPath("/slovar/")).toBe(false);
    expect(languageFromPath("/sl/")).toBe("sl");
    expect(languageFromPath("/navodila/oblike.html")).toBeNull();
  });

  it("moves the start page's address with the language, and leaves the editor's alone", () => {
    expect(startPathFor("/", "sl")).toBe("/sl/");
    expect(startPathFor("/sl/", "en")).toBe("/");
    expect(startPathFor("/sl/", "de")).toBe("/");
    expect(startPathFor("/sl/", "sl")).toBeNull();
    expect(startPathFor("/", "en")).toBeNull();
    expect(startPathFor("/guide/index.html", "sl")).toBeNull();
  });

  it("takes /sl/ as a choice of Slovenian, unless the query names a language", () => {
    const saved: Record<string, string> = {};
    const setItem = (key: string, value: string) => (saved[key] = value);
    expect(adoptLanguageParam({ location: { search: "", pathname: "/sl/" }, localStorage: { setItem } }, "k")).toBe("sl");
    expect(saved.k).toBe("sl");
    expect(adoptLanguageParam({ location: { search: "?lang=en", pathname: "/sl/" }, localStorage: { setItem } }, "k")).toBe("en");
    expect(adoptLanguageParam({ location: { search: "", pathname: "/" }, localStorage: { setItem } }, "k")).toBeNull();
  });

  it("shows the landing in the address's language before the first paint", () => {
    expect(boot({ href: "https://tools.3dnaklik.si/sl/", languages: ["en-US"] })).toMatchObject({ lang: "sl", start: null, replacedWith: null });
    expect(boot({ href: "https://tools.3dnaklik.si/", languages: ["en-US"] })).toMatchObject({ lang: "en", start: null, replacedWith: null });
    // A search engine reads / as it is: English, no storage, no redirect.
    expect(boot({ href: "https://tools.3dnaklik.si/", languages: ["en-US", "en"] }).replacedWith).toBeNull();
  });

  it("sends a Slovenian visitor of / to /sl/ at once, keeping the rest of the address", () => {
    expect(boot({ href: "https://tools.3dnaklik.si/", languages: ["sl-SI"] })).toMatchObject({ lang: "sl", start: "redirect", replacedWith: "/sl/" });
    expect(boot({ href: "https://tools.3dnaklik.si/?utm_source=x#faq", stored: "sl" }).replacedWith).toBe("/sl/?utm_source=x#faq");
    expect(boot({ href: "https://tools.3dnaklik.si/?lang=sl" }).replacedWith).toBe("/sl/");
  });

  it("lets someone ask for English on / with ?lang=en, which the Slovenian page's link does", () => {
    expect(LANDING_COPY.sl.otherLanguage.href).toBe("/?lang=en");
    expect(boot({ href: "https://tools.3dnaklik.si/?lang=en", stored: "sl", languages: ["sl-SI"] })).toMatchObject({ lang: "en", replacedWith: null });
  });

  it("keeps the landing out of the way of an address that opens the editor, and of someone who asked for the designs", () => {
    expect(boot({ href: "https://tools.3dnaklik.si/?editor=1&resume=1&lang=sl" })).toMatchObject({ start: "app", replacedWith: null, lang: "sl" });
    expect(boot({ href: "https://tools.3dnaklik.si/?designs" }).start).toBe("designs");
    expect(boot({ href: "https://tools.3dnaklik.si/sl/?designs=1", languages: ["sl-SI"] }).start).toBe("designs");
    expect(boot({ href: "https://tools.3dnaklik.si/", session: "designs" }).start).toBe("designs");
    expect(boot({ href: "https://tools.3dnaklik.si/", standalone: true }).start).toBe("designs");
  });

  it("shows the landing on / and /sl/ to every visit to the website, designs stored or not", () => {
    expect(boot({ href: "https://tools.3dnaklik.si/", designs: '[{"id":"a"}]' }).start).toBeNull();
    expect(boot({ href: "https://tools.3dnaklik.si/sl/", designs: '[{"id":"a"}]', languages: ["sl-SI"] }).start).toBeNull();
    expect(boot({ href: "https://tools.3dnaklik.si/" }).start).toBeNull();
  });
});

describe("the start page's two views, the landing and the designs (3DnaKlik fork)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    resetStartViewForTests();
  });

  it("starts from the head script's verdict and keeps the designs for the rest of the tab's visit", () => {
    const saved: Record<string, string> = {};
    vi.stubGlobal("document", { documentElement: { getAttribute: () => null } });
    vi.stubGlobal("sessionStorage", { setItem: (key: string, value: string) => (saved[key] = value) });
    resetStartViewForTests();
    expect(startView()).toBe("landing");
    showDesigns();
    expect(startView()).toBe("designs");
    expect(saved[START_VIEW_KEY]).toBe("designs");

    for (const start of ["designs", "app"]) {
      vi.stubGlobal("document", { documentElement: { getAttribute: (name: string) => (name === "data-start" ? start : null) } });
      resetStartViewForTests();
      expect(startView()).toBe("designs");
    }
  });

  it("reads the same session key in the head script as the store writes", () => {
    expect(START_BOOT_SCRIPT).toContain(`sessionStorage.getItem("${START_VIEW_KEY}")==="designs"`);
  });

  it("leads a visitor with designs to the last one and to all of them", () => {
    const designs = [
      { name: "Old bracket", updatedAt: 1 },
      { name: "Gear holder", updatedAt: 5 },
    ];
    const english = renderToStaticMarkup(createElement(ForkLandingHero, { designs, onContinue: () => {} }));
    expect(english).toContain("“Gear holder”");
    expect(english).toContain(LANDING_COPY.en.myDesigns);
    expect(english).toContain('<span class="fl-count">2</span>');
    expect(english).toContain(LANDING_COPY.en.orStart[1]);
    expect(english).not.toContain(LANDING_COPY.en.openFileHint);
    const first = renderToStaticMarkup(createElement(ForkLandingHero, { designs: [], onContinue: () => {} }));
    expect(first).toContain(LANDING_COPY.en.startDesign);
    expect(first).not.toContain(LANDING_COPY.en.myDesigns);
  });

  it("hides upstream's start page under the hero by class names upstream still uses", () => {
    const css = read("apps/web/src/components/forkLanding.css");
    expect(css).toContain(".dashboard-main:has(> .fl-hero) > :not(.fl-hero, .fl-sections, .dashboard-import-notice, .dashboard-legal)");
    expect(css).toContain('html[data-start="designs"] .fl-static-main');
    expect(read("apps/web/src/app/page.tsx")).toContain('className="dashboard-import-notice"');
    expect(read("apps/web/src/app/page.tsx")).toContain('<section className={`dashboard-main${');
    expect(read("apps/web/src/components/AppFooter.tsx")).toContain('"dashboard-legal"');
  });
});

describe("the start page for search engines (3DnaKlik fork)", () => {
  it("is indexed, each language under its own canonical, both named as each other's versions", () => {
    for (const language of ["en", "sl"] as const) {
      const meta = landingMetadata(language);
      expect(meta.robots).toMatchObject({ index: true, follow: true });
      expect(meta.alternates?.canonical).toBe(language === "sl" ? "/sl/" : "/");
      expect(meta.alternates?.languages).toEqual({ en: "/", sl: "/sl/", "x-default": "/" });
      expect(meta.title).toBe(LANDING_META[language].title);
    }
  });

  it("has titles and descriptions of a length search results show whole", () => {
    for (const meta of Object.values(LANDING_META)) {
      expect(meta.title.length).toBeLessThanOrEqual(62);
      expect(meta.description.length).toBeGreaterThanOrEqual(120);
      expect(meta.description.length).toBeLessThanOrEqual(160);
    }
  });

  it("says the same in both languages: as many steps, features, points and questions", () => {
    const { en, sl } = LANDING_COPY;
    expect(sl.steps).toHaveLength(en.steps.length);
    expect(sl.features.map((feature) => feature.icon)).toEqual(en.features.map((feature) => feature.icon));
    expect(sl.printPoints).toHaveLength(en.printPoints.length);
    expect(sl.faq).toHaveLength(en.faq.length);
    expect(sl.trust).toHaveLength(en.trust.length);
  });

  it("describes the application, the page, the site and the company, linked by @id, without FAQ markup", () => {
    const data = landingStructuredData("sl");
    const types = data["@graph"].map((node) => node["@type"]);
    expect(types).toEqual(["WebApplication", "WebPage", "VideoObject", "WebSite", "Organization"]);
    const app = data["@graph"][0] as Record<string, unknown>;
    expect(app).toMatchObject({ url: "https://tools.3dnaklik.si/sl/", inLanguage: "sl", isAccessibleForFree: true, publisher: { "@id": "https://3dnaklik.si/#business" } });
    expect(JSON.stringify(data)).not.toContain("FAQPage");
  });

  it("describes the hero's film in each language, the page pointing at it", () => {
    for (const language of ["en", "sl"] as const) {
      const graph = landingStructuredData(language)["@graph"] as Record<string, unknown>[];
      const video = graph.find((node) => node["@type"] === "VideoObject")!;
      const page = graph.find((node) => node["@type"] === "WebPage")!;
      expect(page.video).toEqual({ "@id": video["@id"] });
      expect(video).toMatchObject({
        contentUrl: `https://tools.3dnaklik.si/assets/3dnaklik/landing/ai-build-${language}.mp4`,
        thumbnailUrl: `https://tools.3dnaklik.si/assets/3dnaklik/landing/ai-build-${language}.webp`,
        uploadDate: "2026-12-11",
        duration: "PT18S",
        inLanguage: language,
      });
      expect(video.description).toMatch(/^(In the|V) 3DnaKlik /);
    }
  });

  it("says 3DnaKlik delivers across the EU, as the main site ships to all 27 member states", () => {
    expect(LANDING_COPY.en.printPoints).toContain("Delivery across the EU");
    expect(LANDING_COPY.sl.printPoints).toContain("Dostava po vsej EU");
    for (const language of ["en", "sl"] as const) {
      const organization = landingStructuredData(language)["@graph"].find((node) => node["@type"] === "Organization") as Record<string, unknown>;
      expect(organization.areaServed).toEqual({ "@type": "Place", name: "European Union" });
      expect(JSON.stringify(LANDING_COPY[language])).not.toMatch(/across Slovenia|po vsej Sloveniji/);
    }
    // llms.txt is written at build time from this script.
    expect(read("scripts/build-tutorials.mjs")).toContain("delivery across the EU");
  });

  it("ships each language's film and poster, a silent loop that the page plays and pauses itself", () => {
    for (const language of ["en", "sl"] as const) {
      const film = HERO_VIDEO[language];
      for (const file of [film.src, film.poster]) expect(readFileSync(path.join(root, "apps/web/public", file)).length).toBeGreaterThan(50_000);
      const hero = renderToStaticMarkup(createElement(ForkLandingHero, { language }));
      expect(hero).toContain(`src="${film.src}"`);
      expect(hero).toContain(`poster="${film.poster}"`);
      expect(hero).toMatch(/<video[^>]*\bmuted=""[^>]*\bloop=""[^>]*playsInline=""/);
      // No autoplay attribute: the page starts it, unless the visitor asks for less motion or to save data.
      expect(hero).not.toMatch(/<video[^>]*autoplay/i);
      expect(hero).toMatch(/<video[^>]*aria-label="Video: /);
      expect(hero).toContain(`aria-label="${LANDING_COPY[language].videoPlay}"`);
      expect(hero).toContain(`<figcaption class="fl-media-caption">${LANDING_COPY[language].videoCaption}</figcaption>`);
    }
  });

  it("writes the landing into the exported page, visible, in the page's language, with the structured data", () => {
    const english = renderToStaticMarkup(createElement(ForkStaticStart));
    expect(english).toContain(`<h1 id="fl-hero-title" class="fl-hero-title">${LANDING_COPY.en.heroTitle}</h1>`);
    expect(english).toContain('href="/?editor=1"');
    expect(english).toContain('type="application/ld+json"');
    expect(english).not.toContain("visually-hidden");
    const slovenian = renderToStaticMarkup(createElement(PageLanguageProvider, { language: "sl" }, createElement(ForkStaticStart)));
    expect(slovenian).toContain(LANDING_COPY.sl.heroTitle);
    expect(slovenian).toContain('"inLanguage":"sl"');
    expect(slovenian).toContain('href="/?lang=en"');
    for (const item of LANDING_COPY.sl.faq) expect(slovenian).toContain(item.q);
  });

  it("is hooked into upstream's start page with a line each", () => {
    const page = read("apps/web/src/app/page.tsx");
    expect(page).toContain("return <ForkStaticStart />;");
    expect(page).toContain("{simpleMode ? null : <ForkLandingHero onCreate={onCreate} onOpenFile={onImportFile} designs={localDesigns} onContinue={onWorkspace} />}");
    expect(page).toContain("{simpleMode ? null : <ForkLandingSections />}");
    expect(read("apps/web/src/app/sl/page.tsx")).toContain('<PageLanguageProvider language="sl">');
    expect(read("apps/web/src/app/layout.tsx")).toContain("__html: START_BOOT_SCRIPT");
  });

  it("gives the exported Slovenian page its language", () => {
    expect(slovenianPage('<!DOCTYPE html><html lang="en" data-theme="dark">')).toBe('<!DOCTYPE html><html lang="sl" data-theme="dark">');
    expect(() => slovenianPage("<html>")).toThrow();
  });
});

describe("the user guide in search (3DnaKlik fork)", () => {
  it("indexes English and Slovenian pages of their own text, nothing else", () => {
    expect(guidePageIndexed("en")).toBe(true);
    expect(guidePageIndexed("sl")).toBe(true);
    expect(guidePageIndexed("de")).toBe(false);
    expect(guidePageIndexed("sl", { englishPath: "/guide/x.html" })).toBe(false);
    expect(guidePageIndexed("en", { noindex: true })).toBe(false);
    expect(guideRobotsMeta(false)).toBe('<meta name="robots" content="noindex, follow">');
    expect(guideRobotsMeta(false, { noindex: true })).toBe('<meta name="robots" content="noindex, nofollow">');
    expect(indexedAlternates({ en: "/a", sl: "/b", de: "/c", "x-default": "/a" })).toEqual({ en: "/a", sl: "/b", "x-default": "/a" });
  });

  it("lists the start pages first in the sitemap, then the indexed guide pages", () => {
    const pages = sitemapPages([
      { path: "/guide/shapes.html", alternates: { en: "/guide/shapes.html", sl: "/navodila/oblike.html", de: "/anleitung/formen.html" } },
      { path: "/anleitung/formen.html", alternates: { en: "/guide/shapes.html", de: "/anleitung/formen.html" } },
      { path: "/navodila/oblike.html", alternates: { en: "/guide/shapes.html", sl: "/navodila/oblike.html" } },
    ]);
    expect(pages.map((page) => page.path)).toEqual(["/", "/sl/", "/guide/shapes.html", "/navodila/oblike.html"]);
    expect(pages[2].alternates).toEqual({ en: "/guide/shapes.html", sl: "/navodila/oblike.html" });
  });
});

describe("the tutorials (3DnaKlik fork)", async () => {
  const tutorials = await readTutorials();
  const messages = { en: await loadMessages("en"), sl: await loadMessages("sl") };

  it("come in English and Slovenian, with unique slugs and complete front matter", () => {
    expect(tutorials.length).toBeGreaterThanOrEqual(1);
    for (const language of ["en", "sl"]) {
      const slugs = tutorials.map((tutorial) => tutorial.versions[language]?.slug).filter(Boolean);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
    for (const tutorial of tutorials) {
      for (const version of Object.values(tutorial.versions) as { title: string; description: string; summary: string }[]) {
        expect(version.title.length).toBeLessThanOrEqual(70);
        expect(version.description.length).toBeGreaterThanOrEqual(100);
        expect(version.description.length).toBeLessThanOrEqual(170);
        expect(version.summary.length).toBeGreaterThan(0);
      }
    }
  });

  it("render with the guide's renderer, name their twin as hreflang and end with the way to the quote", () => {
    for (const tutorial of tutorials) {
      for (const version of Object.values(tutorial.versions) as { language: "en" | "sl"; slug: string; body: string }[]) {
        const twin = (Object.values(tutorial.versions) as { language: string }[]).find((other) => other.language !== version.language) ?? null;
        const html = renderTutorialPage({ version, twin, related: [], messages: messages[version.language] });
        expect(html).toContain(`<html lang="${version.language}">`);
        expect(html).toContain('<meta name="robots" content="index, follow, max-image-preview:large">');
        expect(html).toContain(`href="${quoteLink(version.language, (version as unknown as { id: string }).id)}"`);
        expect(html).toContain('"@type":"TechArticle"');
        expect(html).not.toMatch(/\{\{(?:ui|value|icon):|layerling\.com/);
        if (twin) expect(html).toContain('hreflang="x-default"');
      }
    }
  });

  it("have a list page per language and go into the sitemap with their language versions", () => {
    const versions = tutorials.map((tutorial) => tutorial.versions.en).filter(Boolean);
    const list = renderTutorialList({ language: "en", versions, otherHasList: true });
    for (const version of versions) expect(list).toContain(`/tutorials/${version.slug}.html`);
    const entries = tutorialSitemapEntries(tutorials);
    expect(entries[0].path).toBe("/tutorials/");
    expect(entries.length).toBe(tutorials.reduce((sum, tutorial) => sum + Object.keys(tutorial.versions).length, 0) + 2);
  });
});

describe("the landing's prompt (3DnaKlik fork)", () => {
  const hero = (language: "en" | "sl") => renderToStaticMarkup(createElement(ForkLandingHero, { language }));
  const text = (html: string, selector: RegExp) => html.match(selector)?.[1]?.replace(/<[^>]*>/g, "");

  it("keeps the hero's H1 and lead unchanged", () => {
    for (const language of ["en", "sl"] as const) {
      const html = hero(language);
      expect(text(html, /<h1[^>]*>(.*?)<\/h1>/)).toBe(LANDING_COPY[language].heroTitle);
      expect(text(html, /<p class="fl-hero-lead">(.*?)<\/p>/)).toBe(LANDING_COPY[language].heroLead);
    }
  });

  it("makes no network request and imports no AI panel code", () => {
    const forbidden = /ForkAiPanel|forkAiClient|forkAccount|forkAiStrings/;
    const source = read("apps/web/src/components/ForkLanding.tsx");
    const imports = [...source.matchAll(/^import\s[^;]*?["']([^"']+)["']/gm)].map((match) => match[1]);
    for (const from of imports) expect(from, `ForkLanding.tsx imports ${from}`).not.toMatch(forbidden);
    expect(source).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|new WebSocket/);
  });
});
