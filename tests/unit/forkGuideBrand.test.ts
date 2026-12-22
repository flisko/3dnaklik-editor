import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
// @ts-expect-error the guide build is a plain .mjs module
import { readChapters, renderBlocks, renderPrintAll } from "../../scripts/build-guide.mjs";
// @ts-expect-error the guide brand is a plain .mjs module
import { BRAND_STYLE, GUIDE_KEEP, GUIDE_ORIGIN, GUIDE_REWRITES, brandGuideStrings, brandSentence, guideBrand, guideFooter } from "../../scripts/guide-brand.mjs";
import { GUIDE_LANGUAGE_TEXTS } from "@/lib/guideLanguageTexts";
import { LANGUAGES, LANGUAGE_INFO } from "@/lib/languages";

// 3DnaKlik fork: the user guide under this installation's name and look (scripts/guide-brand.mjs).
vi.setConfig({ testTimeout: 30_000 });

const root = path.resolve(__dirname, "../..");
const en = (text: string) => brandSentence(text, "en") as string;
const sl = (text: string) => brandSentence(text, "sl") as string;

describe("the program's name in the guide's English", () => {
  it("says the editor, with a capital at the start of a sentence and after a full stop", () => {
    expect(en("If the size is too large for the edge, layerling says so.")).toBe("If the size is too large for the edge, the editor says so.");
    expect(en("layerling remembers the switch. Then layerling joins them.")).toBe("The editor remembers the switch. Then the editor joins them.");
    expect(en("**Good to know:** layerling works with real CAD geometry")).toBe("**Good to know:** the editor works with real CAD geometry");
    expect(en("dimples that Layerling cuts into the wall")).toBe("dimples that the editor cuts into the wall");
  });

  it("keeps the possessive and drops the article where a word already says which", () => {
    expect(en("build the part from layerling's own shapes")).toBe("build the part from the editor's own shapes");
    expect(en("Every open layerling tab shares the card.")).toBe("Every open editor tab shares the card.");
    expect(en("When you open layerling again after an update")).toBe("When you open the editor again after an update");
  });

  it("uses the full name and our wording where a sentence says what is not true here", () => {
    expect(en("layerling is a design program for 3D printing that runs right in your browser.")).toBe("The 3DnaKlik 3D Editor is a design program for 3D printing that runs right in your browser.");
    expect(en("Open [layerling.com](https://layerling.com/). On the start page")).toBe("Open the [3DnaKlik 3D Editor](/). On the start page");
    expect(en("Now and then a second card stands above it: a notice from the author of layerling, for example.")).toBe("");
  });

  it("leaves addresses, file and tool names, the file format and upstream's own things alone", () => {
    for (const text of [
      "An AI runs the same check with `layerling_check_print`.",
      "saves the settings of the window in a file (layerling-settings-<date>.json): the colours",
      "described in the [README on GitHub](https://github.com/henmedia/layerling/blob/main/README.md).",
      "That works for layerling designs (`.lyl`) as well as STL",
      "A layerling design (`.lyl`, or an older `.skf`) comes back as a new design.",
      "a free tool from the community: [Export to layerling](https://taylormadearmy.github.io/tinkercad-layerling-importer/) by taylormadearmy",
      "Whoever runs layerling on a server can start everyone in it with `LAYERLING_SIMPLE_MODE=true`",
      "image `henmedia/layerling` on Docker Hub",
    ]) {
      expect(en(text), text).toBe(text);
    }
  });
});

describe("the program's name in the guide's Slovenian", () => {
  it("declines urejevalnik as the name was declined", () => {
    expect(sl("Če je mera prevelika za rob, layerling to pove.")).toBe("Če je mera prevelika za rob, urejevalnik to pove.");
    expect(sl("posoda iz layerlinga ustreza podstavku")).toBe("posoda iz urejevalnika ustreza podstavku");
    expect(sl("Datoteke iz Dropboxa manjkajo v layerlingu na iPadu.")).toBe("Datoteke iz Dropboxa manjkajo v urejevalniku na iPadu.");
    expect(sl("Layerling izreže žep v vsak kot. Zato layerling pokaže oba.")).toBe("Urejevalnik izreže žep v vsak kot. Zato urejevalnik pokaže oba.");
  });

  it("puts the case of 'program' onto urejevalnik", () => {
    expect(sl("Vsak del v programu layerling se začne z obliko.")).toBe("Vsak del v urejevalniku se začne z obliko.");
    expect(sl("Začetna stran programa layerling: zgoraj")).toBe("Začetna stran urejevalnika: zgoraj");
  });

  it("rewords the possessive adjective and the version number by hand", () => {
    expect(sl("ali preproste dele zgradi iz layerlingovih lastnih oblik.")).toBe("ali preproste dele zgradi iz lastnih oblik urejevalnika.");
    expect(sl("Rebro, narejeno v layerling 1.148.0, te oznake še nima")).toBe("Rebro, narejeno z različico urejevalnika 1.148.0, te oznake še nima");
  });

  it("leaves addresses, tool names, the file format and upstream's own things alone", () => {
    for (const text of [
      "UI naredi isto preverjanje z `layerling_check_print`.",
      "To deluje z načrti programa layerling (`.lyl`) prav tako kot z datotekami STL",
      "**{{ui:import.insertProject}}:** Telesa načrta programa layerling pridejo zraven v odprtega.",
      "Kdor poganja layerling na strežniku, lahko v njem vse zažene z `LAYERLING_SIMPLE_MODE=true`",
      "piše v [README na GitHubu](https://github.com/henmedia/layerling/blob/main/README.de.md).",
    ]) {
      expect(sl(text), text).toBe(text);
    }
  });
});

describe("the other languages", () => {
  it("keep their text as upstream wrote it", () => {
    expect(brandSentence("Alles, was layerling kann, Schritt für Schritt.", "de")).toBe("Alles, was layerling kann, Schritt für Schritt.");
    expect(brandSentence("Možnosti Layerlingu krok za krokem.", "cs")).toBe("Možnosti Layerlingu krok za krokem.");
  });

  it("carry the product's name in the title of the guide", () => {
    for (const code of LANGUAGES) {
      const strings = brandGuideStrings(code, { ...GUIDE_LANGUAGE_TEXTS.en, ...GUIDE_LANGUAGE_TEXTS[code] });
      expect(strings.site, code).toContain(code === "sl" ? "3DnaKlik 3D urejevalnik" : "3DnaKlik 3D Editor");
      expect(strings.site, code).not.toMatch(/layerling/i);
    }
  });
});

describe("the hand-worded sentences", () => {
  // Upstream rewords its chapters often: a pair whose wording is gone would silently stop applying.
  it("still find their upstream wording in the chapters", async () => {
    for (const language of ["en", "sl"] as const) {
      const text = (await readChapters(language)).map((chapter: { title: string; summary: string; body: string }) => `${chapter.title}\n${chapter.summary}\n${chapter.body}`).join("\n");
      for (const [upstream] of GUIDE_REWRITES[language]) expect(text.includes(upstream), `${language}: ${upstream.slice(0, 80)}`).toBe(true);
      for (const kept of GUIDE_KEEP[language]) if (typeof kept === "string") expect(text.includes(kept), `${language}: ${kept}`).toBe(true);
    }
  });
});

describe("a chapter of the guide", () => {
  const heading = "## When layerling feels slow\n\nlayerling calculates everything in your browser.";

  it("keeps the heading's id as upstream's text gives it, so help links land", () => {
    const brand = guideBrand("en", { number: "02", title: "View", summary: "", fallback: false });
    const { html } = renderBlocks(heading, { language: "en", messages: {}, ...brand.context });
    expect(html).toContain('<h2 id="when-layerling-feels-slow">When the editor feels slow</h2>');
    expect(html).toContain("<p>The editor calculates everything in your browser.</p>");
  });

  it("keeps the name in a chapter or section about upstream, with a note that says so", () => {
    const ai = guideBrand("sl", { number: "14", title: "UI z MCP", summary: "", fallback: false });
    expect(renderBlocks("layerling ima strežnik MCP.", { language: "sl", messages: {}, ...ai.context }).html).toBe("<p>layerling ima strežnik MCP.</p>");
    expect(ai.notes("<p>x</p>")).toMatch(/^<p class="upstream-note">To poglavje velja za <a href="https:\/\/github.com\/henmedia\/layerling"/);

    const faq = guideBrand("en", { number: "18", title: "FAQ", summary: "", fallback: false });
    const markdown = "## About layerling\n\nlayerling is developed full time.\n\n## Printing\n\nlayerling warns.";
    const { html } = renderBlocks(markdown, { language: "en", messages: {}, ...faq.context });
    expect(html).toContain('<h2 id="about-layerling">About layerling</h2>');
    expect(html).toContain("<p>layerling is developed full time.</p>");
    expect(html).toContain("<p>The editor warns.</p>");
    expect(faq.notes(html)).toContain('About layerling</h2>\n<p class="upstream-note">This section is about');
  });

  it("names an English chapter shown in another language in English", () => {
    const brand = guideBrand("de", { number: "03", title: "Shapes", summary: "Every part in layerling starts with a shape.", fallback: true });
    expect(brand.chapter.summary).toBe("Every part in the editor starts with a shape.");
    expect(guideBrand("de", { number: "03", title: "Formen", summary: "Alles in layerling", fallback: false }).chapter.summary).toBe("Alles in layerling");
  });
});

describe("the page around the chapters", () => {
  const environment = {
    NEXT_PUBLIC_SOURCE_CODE_URL: "https://github.com/flisko/3dnaklik-editor",
    NEXT_PUBLIC_RELEASES_SOURCE_URL: "https://github.com/henmedia/layerling",
    NEXT_PUBLIC_IMPRINT_URL: "https://3dnaklik.si/sl/about",
    NEXT_PUBLIC_PRIVACY_URL: "https://3dnaklik.si/sl/privacy",
    NEXT_PUBLIC_SUPPORT_HINT: "off",
  };
  const messages = { "dashboard.releaseNotes": "v{version}", "footer.trademark": "Tinkercad is a trademark of Autodesk, Inc." };

  it("has a footer with the order link, the legal pages, our source and the credit, and no community or donation links", () => {
    const english = guideFooter({ language: "en", messages, environment, version: "1.2.3" });
    expect(english).toContain('href="https://3dnaklik.si/en/quote"');
    expect(english).toContain("Order the 3D print → 3DnaKlik");
    expect(english).toContain('href="https://github.com/flisko/3dnaklik-editor"');
    expect(english).toContain("This guide is from layerling, the open-source editor this one is built on (AGPL-3.0)");
    expect(english).toContain('href="https://3dnaklik.si/sl/privacy"');
    expect(english).toContain('href="https://github.com/henmedia/layerling/releases"');
    expect(english).not.toMatch(/discussions|forum|facebook|support\.html|sponsor/i);
    const slovenian = guideFooter({ language: "sl", messages, environment, version: "1.2.3" });
    expect(slovenian).toContain('href="https://3dnaklik.si/sl/quote"');
    expect(slovenian).toContain("Naroči 3D tisk → 3DnaKlik");
    expect(slovenian).toContain("Navodila izvirajo iz odprtokodnega programa layerling, na katerem temelji ta urejevalnik (AGPL-3.0)");
    expect(guideFooter({ language: "de", messages, environment, version: "1.2.3" })).toContain('href="https://3dnaklik.si/en/quote"');
  });

  it("runs on the editor's origin, its print page out of search, in the brand look", () => {
    const landing = readFileSync(path.join(root, "apps/web/src/lib/forkLanding.ts"), "utf8");
    expect(landing).toContain(`export const SITE_ORIGIN = "${GUIDE_ORIGIN}";`);
    const chapters = [{ slug: "shapes", title: "Shapes", summary: "What there is", fallback: false }];
    const page = renderPrintAll({ language: "sl", chapters, printable: [{ chapter: chapters[0], html: "<p>x</p>" }], footer: "", languageLinks: [] });
    expect(page).toContain(`<link rel="canonical" href="${GUIDE_ORIGIN}/navodila/print-all.html">`);
    expect(page).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(page).toContain("<b>3DnaKlik 3D urejevalnik</b>");
    expect(page).toContain(BRAND_STYLE);
    expect(page).not.toContain("layerling.com");
    expect(page).not.toContain('localStorage.getItem("layerling.theme")');
    expect(BRAND_STYLE).toContain("--accent: #00d4ff");
    expect(BRAND_STYLE).toContain('font-family:"Space Grotesk"');
  });
});
