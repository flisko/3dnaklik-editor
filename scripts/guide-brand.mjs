import { register } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { BRAND_COLORS, FONT_FACES, FONT_UI, INK } from "./generate-3dnaklik-theme.mjs";

/*
 * 3DnaKlik fork: the user guide (scripts/build-guide.mjs) as this installation shows it, kept apart from upstream's
 * builder so a merge touches a handful of lines there. What it decides:
 *
 * - the name and origin in the page chrome (titles, header, canonical, footer), and the brand look (BRAND_STYLE, laid
 *   over upstream's sheet: one dark theme on the 3dnaklik.si palette, whatever the visitor's system prefers);
 * - the footer: the way to the print service, the legal pages, this fork's source and the credit to layerling, from
 *   the same settings the app reads (apps/web/.env.production, see readEnvironment in build-guide.mjs);
 * - the interface's words the guide quotes ({{ui:key}}), passed through the app's own brandText (brandName.ts), so a
 *   button is named in the guide as the app names it;
 * - the program's name in the chapters' sentences, at build time: docs/guide is upstream's and is never edited here.
 *   English says "the editor", Slovenian "urejevalnik" with its case ending, titles carry the full name. What
 *   describes upstream itself (its AI bridge, hosting your own copy, its videos and community, the project) keeps the
 *   name, with a note that says so. The other languages keep their text as upstream wrote it: renaming a declined
 *   name in 25 grammars unreviewed would break sentences, and the footer says whose guide it is.
 *
 * Heading ids are worked out from the text as upstream wrote it, before the renaming, so every anchor the app's help
 * buttons use stays where it was.
 */

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const webLib = (name) => pathToFileURL(join(root, "apps", "web", "src", "lib", name)).href;

// brandName.ts imports with the app's "@/" alias; Vitest resolves that itself, plain Node through this hook.
if (!process.env.VITEST) register("./web-src-alias-hooks.mjs", import.meta.url);
const { BRAND_NAME, brandText } = await import(webLib("brandName.ts"));
const { UPSTREAM_SOURCE_URL, footerText, orderPrintUrl } = await import(webLib("forkFooter.ts"));
const { LANGUAGE_INFO } = await import(webLib("languages.ts"));
const { GUIDE_LANGUAGE_TEXTS } = await import(webLib("guideLanguageTexts.ts"));

/** Where this installation runs (the same origin as `SITE_ORIGIN` in apps/web/src/lib/forkLanding.ts). */
export const GUIDE_ORIGIN = "https://tools.3dnaklik.si";

/*
 * Search: the guide in English and Slovenian is indexed, the two languages this installation reworded where upstream's
 * sentences would not be true here (GUIDE_REWRITES). Every other language stays out of search (noindex, its links still
 * followed): its text is upstream's as it stands. An indexed page names only the indexed languages as its versions,
 * and the sitemap lists the start pages, these guide pages and the tutorials (scripts/build-tutorials.mjs adds those).
 */
export const INDEXED_GUIDE_LANGUAGES = ["en", "sl"];
const INDEXED_HREFLANG = new Set(["en", "sl", "x-default"]);

/** Whether a guide page goes into search: an indexed language, its own text (no English stand-in), not a print page. */
export function guidePageIndexed(language, { noindex = false, englishPath } = {}) {
  return INDEXED_GUIDE_LANGUAGES.includes(language) && !noindex && !englishPath;
}

/**
 * The robots meta tag of a guide page. A page the guide itself keeps out (the print page, a copy of all the others)
 * stays out as upstream has it; a page out of search only for its language still lets its links be followed.
 */
export function guideRobotsMeta(indexed, { noindex = false } = {}) {
  if (indexed) return '<meta name="robots" content="index, follow, max-image-preview:large">';
  return `<meta name="robots" content="${noindex ? "noindex, nofollow" : "noindex, follow"}">`;
}

/** A page's language versions as an indexed page names them: English, Slovenian and x-default. */
export function indexedAlternates(alternates) {
  return Object.fromEntries(Object.entries(alternates).filter(([code]) => INDEXED_HREFLANG.has(code)));
}

/** The start pages, which head the sitemap (app/page.tsx and app/sl/page.tsx; lib/forkLanding.ts). */
const START_PAGES = [
  { path: "/", alternates: { en: "/", sl: "/sl/" } },
  { path: "/sl/", alternates: { en: "/", sl: "/sl/" } },
];

/** What the sitemap lists: the start pages, then the guide pages that are indexed, with their indexed versions. */
export function sitemapPages(guidePages) {
  const indexedDirs = new Set(INDEXED_GUIDE_LANGUAGES.map((code) => `/${LANGUAGE_INFO[code].guideDir}/`));
  const guide = guidePages
    .filter((page) => [...indexedDirs].some((dir) => page.path.startsWith(dir)))
    .map((page) => ({ path: page.path, alternates: indexedAlternates(page.alternates) }));
  return [...START_PAGES, ...guide];
}

/** The app's default when NEXT_PUBLIC_SOURCE_CODE_URL is not set (appUpdate.ts). */
const DEFAULT_SOURCE_CODE_URL = "https://github.com/henmedia/layerling";

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** The product's name as a language of the guide writes it: Slovenian has its own, every other language the English one. */
export function productName(language) {
  return language === "sl" ? BRAND_NAME.sl : BRAND_NAME.en;
}

/* ------------------------------------------------------------------------------------------------------------------
 * The words of the page around the chapters.
 */

const OWN_GUIDE_STRINGS = {
  en: {
    site: "3DnaKlik 3D Editor user guide",
    overviewLead:
      "Everything the 3DnaKlik 3D Editor can do, step by step. The pictures are taken in layerling, the open-source editor this one is built on, so their colours differ from what you see here; the tools are the same.",
  },
  sl: {
    site: "Navodila za 3DnaKlik 3D urejevalnik",
    overviewLead:
      "Vse, kar zmore 3DnaKlik 3D urejevalnik, korak za korakom. Slike so posnete v angleškem vmesniku programa layerling, odprtokodnega urejevalnika, na katerem temelji ta, zato so barve drugačne kot tukaj; orodja so enaka.",
  },
};

/**
 * The words of a guide page in `code`, with the product's name: the title of the guide in English and Slovenian as
 * written above, in every other language its own word for the guide and the product's name after a dash (no grammar
 * to get wrong). `brand` is the name in the header.
 */
export function brandGuideStrings(code, strings) {
  const brand = productName(code);
  return { ...strings, brand, site: `${strings.home} – ${brand}`, ...OWN_GUIDE_STRINGS[code] };
}

/** The interface's sentences as the app shows them (brandText, which translate() applies too). */
export function brandMessages(language, messages) {
  return Object.fromEntries(Object.entries(messages).map(([key, text]) => [key, typeof text === "string" ? brandText(language, key, text) : text]));
}

/* ------------------------------------------------------------------------------------------------------------------
 * The footer.
 */

const CREDIT = {
  en: "This guide is from layerling, the open-source editor this one is built on (AGPL-3.0)",
  sl: "Navodila izvirajo iz odprtokodnega programa layerling, na katerem temelji ta urejevalnik (AGPL-3.0)",
};

const PRINTER_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>';

/**
 * The footer of every guide page, in place of upstream's renderFooter: no donation or community links. The order link
 * first, the way back to the editor and the operator's legal pages; then this fork's source (AGPL-3.0 §13), the credit
 * and the version, as the app's footer has them (AppFooter.tsx). Settings as the app reads them; unset ones drop out.
 */
export function guideFooter({ language, messages, environment, version }) {
  const link = (href, label, attributes = "") => `<a href="${escapeHtml(href)}"${attributes}>${label}</a>`;
  const external = ' rel="noopener"';
  const fork = footerText(language);
  const legal = LANGUAGE_INFO[language].legal;
  const guide = { ...GUIDE_LANGUAGE_TEXTS.en, ...GUIDE_LANGUAGE_TEXTS[language] };
  const left = [
    link(orderPrintUrl(language), `${PRINTER_ICON}${escapeHtml(fork.orderPrint)}`, ` class="order-print" title="${escapeHtml(fork.orderPrintTitle)}"${external}`),
    link("/", escapeHtml(guide.openEditor)),
  ];
  const imprintUrl = environment.NEXT_PUBLIC_IMPRINT_URL?.trim();
  if (imprintUrl) left.push(link(imprintUrl, escapeHtml(environment.NEXT_PUBLIC_IMPRINT_LABEL?.trim() || legal.imprint), external));
  const privacyUrl = environment.NEXT_PUBLIC_PRIVACY_URL?.trim();
  if (privacyUrl) left.push(link(privacyUrl, escapeHtml(environment.NEXT_PUBLIC_PRIVACY_LABEL?.trim() || legal.privacy), external));
  const sourceUrl = environment.NEXT_PUBLIC_SOURCE_CODE_URL?.trim() || DEFAULT_SOURCE_CODE_URL;
  const releasesUrl = `${(environment.NEXT_PUBLIC_RELEASES_SOURCE_URL?.trim() || sourceUrl).replace(/\/+$/, "")}/releases`;
  const right = [
    link(sourceUrl, escapeHtml(fork.sourceCode), external),
    link(UPSTREAM_SOURCE_URL, escapeHtml(CREDIT[language === "sl" ? "sl" : "en"]), ` class="credit"${external}`),
    link(releasesUrl, escapeHtml((messages["dashboard.releaseNotes"] ?? "v{version}").replace("{version}", version)), `${external} title="${escapeHtml(messages["dashboard.releaseNotesTitle"] ?? "")}"`),
  ];
  const group = (items) => `<div>${items.join('<span class="dot" aria-hidden="true">&middot;</span>')}</div>`;
  const trademark = messages["footer.trademark"] ? `<p class="trademark">${escapeHtml(messages["footer.trademark"])}</p>` : "";
  return `<footer class="site-footer">${group(left)}${group(right)}${trademark}</footer>`;
}

/* ------------------------------------------------------------------------------------------------------------------
 * The program's name in the chapters.
 */

/**
 * The name as a word of a sentence, with whatever letters a language adds (layerlinga, layerlingu) and an English
 * "'s", but not inside an address (layerling.com, henmedia/layerling), a file or tool name (layerling-settings-<date>
 * .json, layerling_list_notes, layerling-mcp-skill) or a message type (layerling:hello).
 */
const NAME = /(?<![\p{L}\p{N}_./@:-])layerling(\p{L}*)(?:(['’])s\b)?(?![_/-]|[.:][\p{L}\p{N}])/giu;
const MENTIONS_NAME = /layerling/i;

/** What a sentence carries that is no prose: code, link targets, placeholders, keys and addresses. */
const UNTOUCHABLE = /`[^`]*`|\]\([^)]*\)|\{\{[^}]*\}\}|\[\[[^\]]*\]\]|https?:\/\/[^\s)\]]+/g;

/** Whether `before` (the sentence up to the name) ends where a new sentence starts. */
function sentenceStart(before) {
  const rest = before.replace(/[\s*_“"„‘'(«»]+$/u, "");
  return rest === "" || /[.!?](?:["”“)\]»]|\*\*)?$/u.test(rest);
}

function capitalised(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** English: "the editor", "The editor" at the start of a sentence, "editor" after a word that already says which. */
const EN_DETERMINER = /\b(?:a|an|the|every|any|each|your|older|newer|installed|local)\s+$/i;
function englishName(match, ending, apostrophe, offset, text) {
  if (ending) return match;
  const before = text.slice(0, offset);
  const word = EN_DETERMINER.test(before) ? "editor" : sentenceStart(before) ? "The editor" : "the editor";
  return apostrophe ? `${word}${apostrophe}s` : word;
}

/** Slovenian: "urejevalnik" declines like the name did (layerlinga → urejevalnika), capital at the start of a sentence. */
const SL_ENDINGS = new Set(["", "a", "u", "om"]);
const SL_PROGRAM = /(?<![\p{L}\p{N}_./@:-])(program(?:a|u|om)?) layerling(?![\p{L}\p{N}_/-]|[.:][\p{L}\p{N}])/giu;
function slovenianName(match, ending, apostrophe, offset, text) {
  if (apostrophe || !SL_ENDINGS.has(ending.toLowerCase())) return match;
  const word = `urejevalnik${ending.toLowerCase()}`;
  return sentenceStart(text.slice(0, offset)) ? capitalised(word) : word;
}
function slovenianProgram(match, program, offset, text) {
  // "programa layerling" is "of the program layerling": the case of "program" goes onto "urejevalnik".
  const word = `urejevalnik${program.toLowerCase().slice("program".length)}`;
  return sentenceStart(text.slice(0, offset)) ? capitalised(word) : word;
}

const EN_FOOTER = footerText("en");
const SL_FOOTER = footerText("sl");

/**
 * Sentences reworded by hand, as [upstream wording, ours] pairs: where the rule alone would read wrong, or where the
 * sentence is not true here (layerling.com as the place it runs, the theme switch, upstream's footer, community and
 * announcements). Our wording is final; the rule does not touch it again. `null` leaves the whole paragraph out. A pair
 * whose upstream wording is gone does nothing; tests/unit/forkGuideBrand.test.ts names it, so a reworded upstream
 * sentence is noticed.
 */
export const GUIDE_REWRITES = {
  en: [
    // 01 Getting started
    ["layerling is a design program for 3D printing", "The 3DnaKlik 3D Editor is a design program for 3D printing"],
    ["What you build stays on your computer.", "What you build stays on your computer until you send it to 3DnaKlik for printing."],
    ["Open [layerling.com](https://layerling.com/).", "Open the [3DnaKlik 3D Editor](/)."],
    ["**layerling takes no responsibility for designs kept in the browser.**", "**They exist only in this browser: nobody else, 3DnaKlik included, has a copy.**"],
    ["{{ui:common.theme}} at the very top chooses how layerling looks: as your system, light, silver, dark or graphite.", "The 3DnaKlik 3D Editor has one look, dark in the colours of 3DnaKlik, so it has no theme button."],
    [
      "At the foot of the window: {{ui:dashboard.sponsor}} leads to the page where you can support the project; {{ui:dashboard.userGuide}} opens this guide; {{ui:dashboard.forum}} leads to the place for questions, ideas and bug reports (the discussions on GitHub, in German the forum of drucktipps3d); {{ui:editor.bugReport}} makes a ZIP for a bug report; {{ui:dashboard.projectOnGitHub}} leads to the project on GitHub, and the version number opens the release notes. The links to the imprint and the privacy policy belong to whoever runs the copy of layerling you use.",
      `At the foot of the window: **“${EN_FOOTER.orderPrint}”** opens the instant quote of 3DnaKlik, where you upload the exported STL or 3MF and get the price of the print; {{ui:dashboard.userGuide}} opens this guide; {{ui:editor.bugReport}} makes a ZIP for a bug report; **“${EN_FOOTER.sourceCode}”** leads to the source code of this editor, and **“${EN_FOOTER.builtOn}”** to layerling, the open-source editor it is built on; the version number opens the release notes of layerling, whose version numbers this editor carries. The links to the imprint and the privacy policy lead to the pages of 3DnaKlik, which runs this editor.`,
    ],
    ["a notice from the author of layerling", null],
    // 02 View and workplane
    ["Every open layerling tab", "Every open editor tab"],
    // 07 Sketches, 08 Text, 11 Printing, 12 Files: versions
    ["with an older layerling", "with an older version of the editor"],
    ["**Older layerling versions**", "**Older versions of the editor**"],
    ["A rib made with layerling 1.148.0", "A rib made with version 1.148.0 of the editor"],
    ["an older layerling says", "an older version of the editor says"],
    ["**newer layerling**", "**newer version of the editor**"],
    [": layerling.com always serves the newest version.", ": this site always serves the newest version."],
    // 08 Text
    ["the installed layerling app too", "the installed app too"],
    ["over `https` as on layerling.com.", "over `https`, as here."],
    ["When layerling runs over `http`, say on your own server", "When a copy of layerling runs over `http`, say on your own server"],
    // 12 Files
    ["layerling itself", "the editor itself"],
    [", next to the forum.", "."],
    ["Attach the file to your post in the forum or on GitHub", "Attach the file to your bug report on GitHub"],
    // 15 Offline and install
    ["and how to run it on your own computer.", "and how to run layerling, the editor it is built on, on your own computer."],
    ["On layerling.com and on other web servers an open page", "Here, as on other web servers, an open page"],
    [
      "The colour scheme beside it offers {{ui:theme.short.system}} (follows the operating system), {{ui:theme.short.light}}, {{ui:theme.short.silver}}, {{ui:theme.short.dark}} and {{ui:theme.short.graphite}}, a neutral dark grey.",
      "The editor has one look, dark in the colours of 3DnaKlik.",
    ],
    // 18 FAQ
    ['on layerling.com?"; it means downloading from layerling.com.', 'on tools.3dnaklik.si?"; it means downloading from tools.3dnaklik.si.'],
    ["On layerling.com the default is kept", "Here the default is kept"],
    [
      'The original is only at layerling.com. **Do not download or run a "layerling" installer for any system from any other site:** it does not come from layerling and may contain malware. To be on the safe side, always get layerling only from layerling.com. To run your own copy there is a quick start for Windows and a Docker image.',
      "**Do not download or run an installer for this editor or for layerling, from any site:** there is none, and such a file may contain malware. The 3DnaKlik 3D Editor runs only on tools.3dnaklik.si and inside 3dnaklik.si. To run your own copy of layerling, the open-source editor this one is built on, there is a quick start for Windows and a Docker image.",
    ],
    ["the browser's storage for layerling.com", "the browser's storage for tools.3dnaklik.si"],
    ["the site data of layerling.com", "the site data of tools.3dnaklik.si"],
    ["Attach it in the forum or in the discussions on GitHub. Questions and wishes are welcome in both.", "Attach it to your bug report on GitHub."],
  ],
  sl: [
    // 01 Prvi koraki
    ["layerling je program za konstruiranje za 3D-tisk", "3DnaKlik 3D urejevalnik je program za konstruiranje za 3D-tisk"],
    ["Kar zgradiš, ostane na tvojem računalniku.", "Kar zgradiš, ostane na tvojem računalniku, dokler modela ne pošlješ v tisk pri 3DnaKlik."],
    ["Odpri [layerling.com](https://layerling.com/).", "Odpri [3DnaKlik 3D urejevalnik](/)."],
    ["**layerling ne prevzema odgovornosti za načrte, shranjene v brskalniku.**", "**Obstajajo samo v tem brskalniku: nihče drug, niti 3DnaKlik, nima kopije.**"],
    ["{{ui:common.theme}} čisto na vrhu določa videz layerlinga: kot sistem, svetel, srebrn, temen ali grafiten.", "3DnaKlik 3D urejevalnik ima en sam videz, temen v barvah 3DnaKlik, zato gumba za temo nima."],
    [
      "Na dnu okna: {{ui:dashboard.sponsor}} vodi na stran, kjer lahko podprete projekt; {{ui:dashboard.userGuide}} odpre ta priročnik; {{ui:dashboard.forum}} vodi na mesto za vprašanja, zamisli in poročila o napakah (razprave na GitHubu, v nemščini forum drucktipps3d); {{ui:editor.bugReport}} naredi ZIP za poročilo o napaki; {{ui:dashboard.projectOnGitHub}} vodi do projekta na GitHubu, številka različice pa odpre opombe ob izdaji. Povezavi na podatke o ponudniku in na varstvo zasebnosti pripadata tistemu, ki upravlja kopijo layerlinga, ki jo uporabljate.",
      `Na dnu okna: **„${SL_FOOTER.orderPrint}“** odpre stran s takojšnjo ponudbo 3DnaKlik, kamor naložiš izvoženi STL ali 3MF in dobiš ceno tiska; {{ui:dashboard.userGuide}} odpre ta priročnik; {{ui:editor.bugReport}} naredi ZIP za poročilo o napaki; **„${SL_FOOTER.sourceCode}“** vodi do izvorne kode tega urejevalnika, **„${SL_FOOTER.builtOn}“** pa do programa layerling, odprtokodnega urejevalnika, na katerem temelji; številka različice odpre opombe ob izdaji programa layerling, katerega številke različic nosi ta urejevalnik. Povezavi na podatke o ponudniku in na varstvo zasebnosti vodita na strani 3DnaKlik, ki upravlja ta urejevalnik.`,
    ],
    ["sporočilo avtorja layerlinga", null],
    // 07, 08, 11, 12: različice
    ["**Starejše različice programa layerling**", "**Starejše različice urejevalnika**"],
    ["Rebro, narejeno v layerling 1.148.0", "Rebro, narejeno z različico urejevalnika 1.148.0"],
    ["starejši layerling pove", "starejša različica urejevalnika pove"],
    [": layerling.com vedno dostavi najnovejšo različico.", ": ta stran vedno dostavi najnovejšo različico."],
    // 08 Besedilo
    ["tudi nameščena aplikacija layerling", "tudi nameščena aplikacija"],
    ["prek `https`, kot pri layerling.com.", "prek `https`, kot tukaj."],
    ["Če layerling teče prek `http`, na primer na lastnem strežniku", "Če kopija programa layerling teče prek `http`, na primer na lastnem strežniku"],
    // 12 Datoteke
    ["layerling sam", "urejevalnik sam"],
    ["iz layerlingovih lastnih oblik", "iz lastnih oblik urejevalnika"],
    [" v nogi ob forumu.", " v nogi."],
    ["Datoteko priloži svojemu prispevku na forumu ali pri GitHubu", "Datoteko priloži svoji prijavi napake na GitHubu"],
    // 15 Brez interneta in namestitev
    ["– in kako ga upravljaš na lastnem računalniku.", "– in kako na lastnem računalniku upravljaš layerling, na katerem temelji."],
    ["Na layerling.com in na drugih spletnih strežnikih odprta stran", "Tukaj in na drugih spletnih strežnikih odprta stran"],
    [
      "Barvna shema ob njem ponuja {{ui:theme.short.system}} (sledi operacijskemu sistemu), {{ui:theme.short.light}}, {{ui:theme.short.silver}}, {{ui:theme.short.dark}} in {{ui:theme.short.graphite}}, nevtralno temno sivo.",
      "Urejevalnik ima en sam videz, temen v barvah 3DnaKlik.",
    ],
    // 18 Pogosta vprašanja
    ["prenese »na layerling.com«; mišljeno je: z layerling.com.", "prenese »na tools.3dnaklik.si«; mišljeno je: s tools.3dnaklik.si."],
    ["Na layerling.com je privzeto shranjeno", "Tukaj je privzeto shranjeno"],
    [
      "Izvirnik je samo na layerling.com. **Ne prenašaj in ne zaganjaj namestitvenega programa »layerling« za noben sistem z nobene druge strani:** ne prihaja od layerlinga in lahko vsebuje zlonamerno programsko opremo. Za varnost layerling vedno dobi samo na layerling.com. Za lastno kopijo sta na voljo hitri začetek za Windows in slika Docker.",
      "**Ne prenašaj in ne zaganjaj namestitvenega programa za ta urejevalnik ali za layerling z nobene strani:** takega programa ni, datoteka, ki se izdaja zanj, pa lahko vsebuje zlonamerno programsko opremo. 3DnaKlik 3D urejevalnik teče samo na tools.3dnaklik.si in znotraj strani 3dnaklik.si. Za lastno kopijo programa layerling, odprtokodnega urejevalnika, na katerem temelji ta, sta na voljo hitri začetek za Windows in slika Docker.",
    ],
    ["shramba brskalnika za layerling.com", "shramba brskalnika za tools.3dnaklik.si"],
    ["podatke spletnega mesta layerling.com", "podatke spletnega mesta tools.3dnaklik.si"],
    ["Priloži jo na forumu ali v razpravah na GitHubu. Vprašanja in želje so dobrodošli na obeh mestih.", "Priloži jo prijavi napake na GitHubu."],
  ],
};

/**
 * Wordings that keep the name: the file format (a "layerling design", .lyl), the name of a community tool, and
 * sentences about running a copy of layerling yourself.
 */
export const GUIDE_KEEP = {
  en: ["layerling design", "Export to layerling", "On a copy of layerling on your own computer or server", "host layerling yourself", "Whoever runs layerling on a server"],
  sl: [/[Nn]ačrt\p{L}* programa layerling/gu, "Export to layerling", "Pri kopiji programa layerling na tvojem računalniku ali strežniku", "Kdor poganja layerling na strežniku", "Kdor layerling poganja na lastnem strežniku"],
};

/** Chapters about upstream itself, by number: they keep the name and open with a note saying so. */
const UPSTREAM_CHAPTERS = { "14": "ai", "16": "videos" };

/**
 * Sections about upstream itself, by heading id (the English one, and the Slovenian one in case the two chapters stop
 * pairing): they keep the name and start with a note. Running your own copy and its shared folder, its community, the
 * AI bridge (a copy you run yourself) and the project.
 */
const UPSTREAM_SECTIONS = new Set([
  "shared-designs-on-a-server", "skupni-nacrti-na-strezniku",
  "running-it-yourself", "lastno-upravljanje",
  "help-and-feedback", "pomoc-in-povratne-informacije",
  "ai", "umetna-inteligenca",
  "about-layerling", "o-programu-layerling",
]);

const NOTES = {
  en: {
    ai: 'This chapter applies to <a href="https://github.com/henmedia/layerling" rel="noopener">layerling</a>, the open-source editor this one is built on, when you run a copy of it yourself. In the 3DnaKlik 3D Editor the AI connection is switched off.',
    videos: 'These videos show <a href="https://github.com/henmedia/layerling" rel="noopener">layerling</a>, the open-source editor this one is built on. Its tools work the same way here.',
    section: 'This section is about <a href="https://github.com/henmedia/layerling" rel="noopener">layerling</a>, the open-source editor this one is built on.',
  },
  sl: {
    ai: 'To poglavje velja za <a href="https://github.com/henmedia/layerling" rel="noopener">layerling</a>, odprtokodni urejevalnik, na katerem temelji ta, kadar njegovo kopijo poganjaš sam. V 3DnaKlik 3D urejevalniku je povezava z umetno inteligenco izklopljena.',
    videos: 'Ti videi prikazujejo <a href="https://github.com/henmedia/layerling" rel="noopener">layerling</a>, odprtokodni urejevalnik, na katerem temelji ta. Njegova orodja tu delujejo enako.',
    section: 'Ta razdelek govori o programu <a href="https://github.com/henmedia/layerling" rel="noopener">layerling</a>, odprtokodnem urejevalniku, na katerem temelji ta.',
  },
};

/**
 * One sentence (a paragraph, list item, table cell, heading or caption as markdown) with the program's name as
 * `language` writes it here. Languages other than English and Slovenian are returned as they are.
 */
export function brandSentence(text, language) {
  if (!(language in GUIDE_REWRITES)) return text;
  const held = [];
  const hold = (value) => `\u0001${held.push(value) - 1}\u0001`;
  let work = text;
  for (const [upstream, ours] of GUIDE_REWRITES[language]) {
    if (!work.includes(upstream)) continue;
    if (ours === null) return "";
    work = work.split(upstream).join(hold(ours));
  }
  if (!MENTIONS_NAME.test(work)) return restore(work, held);
  for (const kept of GUIDE_KEEP[language]) work = typeof kept === "string" ? work.split(kept).join(hold(kept)) : work.replace(kept, (span) => hold(span));
  work = work.replace(UNTOUCHABLE, (span) => hold(span));
  if (language === "sl") work = work.replace(SL_PROGRAM, slovenianProgram);
  work = work.replace(NAME, language === "sl" ? slovenianName : englishName);
  return restore(work, held);
}

/** Puts back what brandSentence held; held text may hold text itself, so until nothing is left. */
function restore(work, held) {
  let result = work;
  while (/\u0001\d+\u0001/.test(result)) result = result.replace(/\u0001(\d+)\u0001/g, (_, index) => held[Number(index)]);
  return result;
}

/**
 * The renaming for one chapter of a language's guide. The language of the text decides: an English chapter shown in
 * another language (not translated yet) is English. `context` goes into the chapter's render context of build-guide
 * (renderInline asks `brand`, renderBlocks tells `onHeading`), `notes` adds the notes to the rendered chapter, and
 * `chapter` is the chapter with its title and summary renamed.
 */
export function guideBrand(language, chapter) {
  const textLanguage = chapter.fallback ? "en" : language;
  const notes = NOTES[textLanguage];
  const wholeChapter = notes ? UPSTREAM_CHAPTERS[chapter.number] : undefined;
  let section = { 2: false, 3: false };
  const exempt = () => Boolean(wholeChapter) || section[2] || section[3];
  const brand = (text) => (exempt() ? text : brandSentence(text, textLanguage));
  return {
    chapter: wholeChapter ? chapter : { ...chapter, title: brandSentence(chapter.title, textLanguage), summary: brandSentence(chapter.summary, textLanguage) },
    context: {
      brand,
      onHeading(level, ids) {
        const upstream = ids.some((id) => UPSTREAM_SECTIONS.has(id));
        if (level <= 2) section = { 2: upstream, 3: false };
        else section = { ...section, 3: upstream };
      },
    },
    notes(rendered) {
      // A paragraph GUIDE_REWRITES leaves out renders empty.
      const html = rendered.replace(/<p><\/p>\n?/g, "");
      if (!notes) return html;
      if (wholeChapter) return `<p class="upstream-note">${notes[wholeChapter]}</p>\n${html}`;
      return html.replace(/(<h([23]) id="([^"]+)">(?:<span class="heading-alias" id="([^"]+)"><\/span>)*[\s\S]*?<\/h\2>)/g, (heading, _whole, _level, id) => {
        const aliases = [...heading.matchAll(/class="heading-alias" id="([^"]+)"/g)].map((match) => match[1]);
        return [id, ...aliases].some((candidate) => UPSTREAM_SECTIONS.has(candidate)) ? `${heading}\n<p class="upstream-note">${notes.section}</p>` : heading;
      });
    },
  };
}

/* ------------------------------------------------------------------------------------------------------------------
 * The look: laid over upstream's STYLE (same selectors, later in the sheet).
 */

const C = BRAND_COLORS;
/** Every way upstream's sheet picks its palette (system, stored theme, Graphite), so the brand wins in each. */
const ALL_THEMES = ':root, :root:not([data-theme="light"]), :root[data-theme], :root[data-theme][data-palette]';
const FONT_TEXT = '"Inter", "Avenir Next", Avenir, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

export const BRAND_STYLE = `
/* 3DnaKlik fork: the brand (scripts/guide-brand.mjs). One dark theme on the 3dnaklik.si palette, in every system theme. */
${FONT_FACES.join("\n")}
@media screen {
  ${ALL_THEMES} {
    color-scheme: dark;
    --ground: ${C.background}; --card: ${C.card}; --ink: ${C.text}; --muted: rgba(232, 230, 245, 0.62); --edge: #26264a;
    --accent: ${C.cyan}; --accent-ink: ${INK}; --tint: ${C.elevated}; --code: ${C.elevated};
    --hover: ${C.hover}; --deepest: ${C.deepest}; --violet: ${C.violetLight}; --cyan-soft: rgba(0, 212, 255, 0.1);
  }
  html { scrollbar-color: #34345a ${C.background}; }
  ::selection { background: rgba(0, 212, 255, 0.32); color: ${C.text}; }
}
body { font-family: ${FONT_TEXT}; }
h1, h2, h3, .brand b, .bar, nav.chapters, .card-title, .pager, .cards b, .faq-link b, .toc b, th, .print-actions button, .print-sheet-button, .site-footer { font-family: ${FONT_UI}; }
h1 { font-weight: 700; letter-spacing: -0.02em; }
h2 { font-weight: 700; }
a { text-underline-offset: 2px; text-decoration-color: rgba(0, 212, 255, 0.45); }
a:hover { text-decoration-color: currentColor; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.bar { background: rgba(10, 10, 20, 0.9); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); }
.brand b { font-size: 18px; letter-spacing: -0.01em; }
.guide-search input { border-radius: 10px; }
.guide-search input::placeholder { color: var(--muted); }
.guide-results, .bar .lang-menu ul { background: var(--tint); border-radius: 12px; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5); }
.guide-results a:hover, .guide-results a:focus-visible, .bar .lang-menu a:hover { background: var(--hover); }
.guide-results mark { color: var(--accent); }
mark.guide-hit { background: rgba(0, 212, 255, 0.3); color: var(--ink); box-shadow: 0 0 0 1px rgba(0, 212, 255, 0.55); }
.bar .lang-menu summary:hover { color: var(--ink); }
.bar .lang-menu a { white-space: nowrap; }
.bar .lang-menu a[aria-current] { color: var(--accent); }
.bar a.button, .print-actions button { border-radius: 10px; }
.bar a.button:hover, .print-actions button:hover { background: ${C.cyanDeep}; }
nav.chapters a:hover { background: var(--hover); }
nav.chapters a[aria-current="page"] { background: var(--cyan-soft); color: var(--accent); }
.not-translated { border-radius: 12px; border-inline-start: 3px solid var(--violet); }
.upstream-note { margin: 0 0 20px; padding: 10px 14px; border-radius: 12px; background: rgba(124, 58, 237, 0.12); border: 1px solid rgba(167, 139, 250, 0.35); font-size: 15px; }
.upstream-note a { color: var(--violet); }
aside.tip { border-radius: 12px; border-inline-start: 3px solid var(--accent); }
.tool-card, .toc, .faq-link a, .pager a, .cards a, pre, figure img { border-radius: 12px; }
.card-icon { background: ${C.text}; border-color: transparent; }
:root:not([data-theme="light"]) .card-icon, :root[data-theme] .card-icon, :root[data-theme][data-palette] .card-icon { background: ${C.text}; border-color: transparent; }
kbd { background: var(--tint); border-color: #3a3a60; color: var(--ink); }
pre { background: var(--deepest); border: 1px solid var(--edge); }
figure img { border-color: rgba(232, 230, 245, 0.12); box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45); }
.faq-link a:hover, .pager a:hover, .cards a:hover { border-color: var(--accent); background: var(--tint); }
.print-link a, nav.chapters .print-link a, .print-sheet-button { border-radius: 10px; background: var(--cyan-soft); }
.site-footer a.order-print { display: inline-flex; align-items: center; gap: 6px; color: var(--accent); font-weight: 700; }
.site-footer a.order-print svg { flex: none; }
@media print {
  ${ALL_THEMES} {
    color-scheme: light;
    --ground: #ffffff; --card: #ffffff; --ink: #1a1a1a; --muted: #5c5c5c; --edge: #cfcfcf;
    --accent: #00708f; --accent-ink: #ffffff; --tint: #f1f1f1; --code: #f1f1f1; --deepest: #f1f1f1; --violet: #5b21b6;
  }
  figure img { box-shadow: none; border-color: #cfcfcf; }
  .upstream-note { background: none; border-color: #cfcfcf; }
  .bar { -webkit-backdrop-filter: none; backdrop-filter: none; }
}
`;
