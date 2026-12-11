#!/usr/bin/env node
/*
 * 3DnaKlik fork: the tutorials, from content/tutorials/<id>/<lang>.md to static pages.
 *
 *   English:   /tutorials/index.html and /tutorials/<slug>.html
 *   Slovenian: /vodici/index.html    and /vodici/<slug>.html
 *
 * Written with the user guide's own renderer (scripts/build-guide.mjs), so {{ui:key}} names a button as the editor
 * names it in that language and [[Ctrl]]+[[K]] draws keys as the guide does. Each page carries the way into the
 * editor near the top and the way to the print quote at the end, its language twin as hreflang, Article and
 * Breadcrumb data, and goes into the sitemap the guide build has just written. Run after build-guide.mjs (predev,
 * prebuild, build-static-export.mjs). The output folders are generated, not kept in Git.
 *
 * One flat folder per language (/tutorials/<slug>.html): the service worker keeps such pages as it keeps the guide's.
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { FONT_FACES } from "./generate-3dnaklik-theme.mjs";
import { escapeHtml, loadMessages, parseFrontMatter, renderBlocks } from "./build-guide.mjs";
import { GUIDE_ORIGIN, brandMessages } from "./guide-brand.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const contentRoot = join(root, "content", "tutorials");
const publicRoot = join(root, "apps", "web", "public");
const SITE = GUIDE_ORIGIN;
const LANGUAGES = ["en", "sl"];
// The main site's own LocalBusiness: one entity on both sites (forkLanding.ts ORGANIZATION_ID).
const ORGANIZATION_ID = "https://3dnaklik.si/#business";
const SOCIAL_CARD = `${SITE}/assets/layerling/layerling-social.png`;

/** The words around a tutorial, per language. */
export const TUTORIAL_STRINGS = {
  en: {
    htmlLang: "en",
    ogLocale: "en_US",
    dir: "tutorials",
    product: "3DnaKlik 3D Editor",
    home: "/",
    guide: "/guide/index.html",
    listTitle: "3D printing tutorials",
    listHeading: "3D design and printing tutorials",
    listLead:
      "Short, practical guides for the free 3DnaKlik 3D Editor: design a part in your browser, check it for printing and get it printed by 3DnaKlik in Slovenia.",
    listDescription:
      "Step-by-step tutorials for the free 3DnaKlik 3D Editor: your first 3D model, name keychains, threads, boxes with lids, editing STL files and more.",
    tutorials: "Tutorials",
    userGuide: "User guide",
    openEditor: "Open the editor",
    openEditorFree: "Open the free editor",
    tryTitle: "Follow along in your browser",
    tryText: "The editor opens in a new design, free and without an account. Keep this page open beside it.",
    printTitle: "Ready to print it?",
    printText:
      "In the editor, open Export, choose STL or 3MF and press Send to 3DnaKlik: the quote opens with your model and shows the price in about 30 seconds. Already have a file? Upload it to the quote directly.",
    printCta: "Get a print quote",
    related: "More tutorials",
    byline: "By",
    updated: "Updated",
    readingTime: "Time",
    level: { beginner: "Beginner", intermediate: "Intermediate" },
    other: { href: "/vodici/", text: "Vodiči v slovenščini", lang: "sl" },
    footerQuote: "Order a 3D print",
    footerSource: "Source code",
    footerTrademark:
      "Tinkercad is a trademark of Autodesk, Inc. The 3DnaKlik 3D Editor is an independent project and is not affiliated with Autodesk.",
    quote: "https://3dnaklik.si/en/quote",
    breadcrumbHome: "3DnaKlik 3D Editor",
  },
  sl: {
    htmlLang: "sl",
    ogLocale: "sl_SI",
    dir: "vodici",
    product: "3DnaKlik 3D urejevalnik",
    home: "/sl/",
    guide: "/navodila/index.html",
    listTitle: "Vodiči za 3D modeliranje in 3D tisk",
    listHeading: "Vodiči za 3D modeliranje in 3D tisk",
    listLead:
      "Kratki praktični vodiči za brezplačni 3DnaKlik 3D urejevalnik: oblikuj model v brskalniku, ga preveri za tisk in ga daj natisniti pri 3DnaKlik.",
    listDescription:
      "Vodiči korak za korakom za brezplačni 3DnaKlik 3D urejevalnik: prvi 3D model, obesek z imenom, navoji, škatla s pokrovom, urejanje STL in več.",
    tutorials: "Vodiči",
    userGuide: "Navodila",
    openEditor: "Odpri urejevalnik",
    openEditorFree: "Odpri brezplačni urejevalnik",
    tryTitle: "Sledi v brskalniku",
    tryText: "Urejevalnik se odpre z novim modelom, brezplačno in brez prijave. To stran imej odprto zraven.",
    printTitle: "Je model pripravljen za tisk?",
    printText:
      "V urejevalniku odpri Izvozi, izberi STL ali 3MF in klikni Pošlji v 3DnaKlik: ponudba se odpre s tvojim modelom in v približno 30 sekundah pokaže ceno. Že imaš datoteko? Naloži jo naravnost v ponudbo.",
    printCta: "Izračunaj ceno tiska",
    related: "Več vodičev",
    byline: "Pripravil",
    updated: "Posodobljeno",
    readingTime: "Čas",
    level: { beginner: "Za začetnike", intermediate: "Srednje zahtevno" },
    other: { href: "/tutorials/", text: "Tutorials in English", lang: "en" },
    footerQuote: "Naroči 3D tisk",
    footerSource: "Izvorna koda",
    footerTrademark:
      "Tinkercad je blagovna znamka podjetja Autodesk, Inc. 3DnaKlik 3D urejevalnik je neodvisen projekt in ni povezan s podjetjem Autodesk.",
    quote: "https://3dnaklik.si/sl/quote",
    breadcrumbHome: "3DnaKlik 3D urejevalnik",
  },
};

/** The order in which tutorials are listed: first steps first. Ids not named here follow in alphabetical order. */
const ORDER = ["first-model", "name-keychain", "box-with-lid", "threads", "tolerances", "edit-stl", "svg-to-stl", "image-to-stl", "stl-3mf-step", "stl-to-step", "gridfinity", "cookie-cutter", "gears", "hinges-snap-fits", "enclosure", "free-3d-software", "tinkercad-alternative"];

/** A link to the quote that says, in the main site's analytics, which tutorial sent the visitor. */
export function quoteLink(language, campaign) {
  const url = new URL(TUTORIAL_STRINGS[language].quote);
  url.searchParams.set("utm_source", "tools.3dnaklik.si");
  url.searchParams.set("utm_medium", "tutorial");
  url.searchParams.set("utm_campaign", campaign);
  return url.href;
}

/** The editor, opened on a new design in the page's language. */
export function editorLink(language) {
  return `/?editor=1&lang=${language}`;
}

const REQUIRED = ["slug", "title", "description", "summary", "updated"];

/** Every tutorial with both languages, read and checked. */
export async function readTutorials(directory = contentRoot) {
  if (!existsSync(directory)) return [];
  const ids = (await readdir(directory, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  const tutorials = [];
  for (const id of ids) {
    const versions = {};
    for (const language of LANGUAGES) {
      const file = join(directory, id, `${language}.md`);
      if (!existsSync(file)) continue;
      const { meta, body } = parseFrontMatter(await readFile(file, "utf8"));
      for (const key of REQUIRED) if (!meta[key]) throw new Error(`content/tutorials/${id}/${language}.md: front matter needs "${key}"`);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug)) throw new Error(`content/tutorials/${id}/${language}.md: slug "${meta.slug}" must be lowercase words joined by hyphens`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.updated)) throw new Error(`content/tutorials/${id}/${language}.md: updated must read YYYY-MM-DD`);
      versions[language] = { id, language, ...meta, body };
    }
    if (Object.keys(versions).length) tutorials.push({ id, versions });
  }
  const rank = (id) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
  return tutorials.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
}

function pagePath(language, slug) {
  return `/${TUTORIAL_STRINGS[language].dir}/${slug}.html`;
}

function listPath(language) {
  return `/${TUTORIAL_STRINGS[language].dir}/`;
}

function formatDate(language, isoDate) {
  return new Intl.DateTimeFormat(TUTORIAL_STRINGS[language].htmlLang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${isoDate}T00:00:00Z`));
}

const json = (value) => JSON.stringify(value).replace(/</g, "\\u003c");

const ICONS = {
  plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  printer: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>',
};

export const TUTORIAL_STYLE = `
${FONT_FACES.join("\n")}
:root{--ink:#06060f;--bg:#0a0a14;--card:#11111e;--elevated:#1a1a2e;--hover:#222240;--text:#e8e6f5;--strong:#f5f4fc;--soft:#c4c2dc;--muted:#9d9bba;--line:#23233f;--cyan:#00d4ff;--violet:#a78bfa;--display:"Space Grotesk","Inter","Avenir Next",Arial,sans-serif;--body:"Inter","Space Grotesk","Avenir Next",Arial,sans-serif;color-scheme:dark}
*{box-sizing:border-box}
html{background:var(--bg)}
body{margin:0;color:var(--text);background:var(--bg);font:17px/1.7 var(--body);-webkit-text-size-adjust:100%}
a{color:var(--cyan);text-underline-offset:3px}
a:focus-visible,.button:focus-visible{outline:3px solid var(--violet);outline-offset:3px;border-radius:6px}
.top{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px clamp(16px,4vw,32px);background:rgba(10,10,20,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.brand{display:inline-flex;align-items:center;gap:10px;color:var(--strong);font:600 20px/1.2 var(--display);letter-spacing:-.03em;text-decoration:none}
.brand img{width:36px;height:36px}
.brand small{color:var(--muted);font:500 14px/1 var(--body);letter-spacing:0}
.top nav{display:flex;align-items:center;gap:6px 18px;flex-wrap:wrap;font:500 15px/1.2 var(--body)}
.top nav a:not(.button){color:var(--soft);text-decoration:none}
.top nav a:not(.button):hover{color:var(--strong)}
.button{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:44px;padding:0 18px;border-radius:10px;font:600 16px/1.2 var(--display);letter-spacing:-.01em;text-decoration:none;border:1px solid transparent}
.button-primary{color:var(--ink);background:var(--cyan)}
.button-primary:hover{background:#5ce3ff}
.button-secondary{color:var(--text);background:rgba(17,17,30,.7);border-color:#36365f}
.button-secondary:hover{background:var(--hover)}
main{width:min(760px,100% - 32px);margin:0 auto;padding:28px 0 72px}
.crumbs ol{display:flex;flex-wrap:wrap;gap:4px 8px;margin:0;padding:0;list-style:none;color:var(--muted);font-size:14px}
.crumbs li:not(:last-child)::after{content:"/";margin-left:8px;color:#4a4a72}
.crumbs a{color:var(--soft);text-decoration:none}
.crumbs a:hover{color:var(--strong);text-decoration:underline}
h1{margin:22px 0 0;color:var(--strong);font:600 clamp(2rem,1.3rem + 2.6vw,3.1rem)/1.08 var(--display);letter-spacing:-.03em;text-wrap:balance}
.facts{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0;padding:0;list-style:none}
.facts li{padding:4px 10px;color:var(--soft);background:var(--card);border:1px solid var(--line);border-radius:999px;font-size:14px;line-height:1.4}
.article{margin-top:28px}
.article h2{margin:2.2em 0 .5em;color:var(--strong);font:600 clamp(1.45rem,1.2rem + .8vw,1.85rem)/1.2 var(--display);letter-spacing:-.02em}
.article h3{margin:1.7em 0 .4em;color:var(--text);font:600 1.2rem/1.3 var(--display)}
.article p,.article li{color:var(--soft)}
.article > p:first-child{color:var(--text);font-size:1.12em;line-height:1.65}
.article strong{color:var(--text)}
.article strong.ui{color:var(--strong);white-space:nowrap}
.article ul,.article ol{padding-left:1.4em}
.article li{margin:.35em 0}
.article ol > li::marker{color:var(--cyan);font-weight:700;font-family:var(--display)}
.article code{padding:.1em .35em;color:var(--strong);background:var(--elevated);border-radius:5px;font-size:.9em}
.article kbd{display:inline-block;min-width:1.7em;padding:.05em .45em;color:var(--strong);background:var(--elevated);border:1px solid #3a3a66;border-bottom-width:2px;border-radius:6px;font:600 .82em/1.5 var(--body);text-align:center}
.article .tip{margin:1.4em 0;padding:14px 18px;background:var(--card);border-left:3px solid var(--violet);border-radius:0 10px 10px 0}
.article .tip p{margin:.3em 0}
.article .table-scroll{margin:1.4em 0;overflow-x:auto;border:1px solid var(--line);border-radius:12px}
.article table{width:100%;border-collapse:collapse;font-size:.94em}
.article th,.article td{padding:10px 14px;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)}
.article th{color:var(--strong);background:var(--card);font-family:var(--display)}
.article tr:last-child td{border-bottom:0}
.article .ui-icon svg{width:1.1em;height:1.1em;vertical-align:-.18em}
.box{margin:32px 0;padding:22px 24px;border:1px solid #2d2d58;border-radius:16px;background:linear-gradient(160deg,#16162c,#0e0e1d)}
.box h2{margin:0;color:var(--strong);font:600 1.3rem/1.25 var(--display)}
.box p{margin:8px 0 16px;color:var(--soft)}
.box-print{background:radial-gradient(120% 140% at 100% 0%,rgba(124,58,237,.3),transparent 55%),linear-gradient(160deg,#16162c,#0e0e1d)}
.related{margin-top:56px}
.related h2,.list h2{margin:0 0 16px;color:var(--strong);font:600 1.5rem/1.2 var(--display);letter-spacing:-.02em}
.cards{display:grid;gap:12px;margin:0;padding:0;list-style:none}
.cards a{display:grid;gap:4px;padding:18px 20px;color:var(--text);background:rgba(17,17,30,.6);border:1px solid var(--line);border-radius:12px;text-decoration:none}
.cards a:hover{background:var(--card);border-color:#3d3d70}
.cards b{color:var(--strong);font:600 1.1rem/1.3 var(--display)}
.cards span{color:var(--muted);font-size:15px;line-height:1.5}
.cards em{color:var(--soft);font-style:normal;font-size:13px}
.lead{margin:16px 0 0;color:var(--soft);font-size:1.12em}
.list{margin-top:36px}
.other{margin-top:40px;font-size:15px}
footer{padding:28px clamp(16px,4vw,32px) 40px;color:var(--muted);border-top:1px solid var(--line);font-size:14px}
footer nav{display:flex;flex-wrap:wrap;gap:8px 20px;margin-bottom:12px}
footer a{color:var(--soft)}
@media (max-width:640px){.top{flex-wrap:wrap}.top nav{width:100%;justify-content:space-between}.brand small{display:none}body{font-size:16px}}
`;

function head({ language, title, description, path, alternates, structuredData, type = "article" }) {
  const strings = TUTORIAL_STRINGS[language];
  const links = Object.entries(alternates)
    .map(([code, href]) => `<link rel="alternate" hreflang="${code}" href="${SITE}${href}">`)
    .join("\n    ");
  return `<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${SITE}${path}">
    ${links}
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta name="theme-color" content="#0a0a14">
    <meta property="og:type" content="${type}">
    <meta property="og:site_name" content="${escapeHtml(strings.product)}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${SITE}${path}">
    <meta property="og:locale" content="${strings.ogLocale}">
    <meta property="og:image" content="${SOCIAL_CARD}">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="/assets/layerling/layerling-logo.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/assets/layerling/apple-touch-icon.png">
    <link rel="preload" href="/assets/3dnaklik/fonts/space-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
    <script type="application/ld+json">${json(structuredData)}</script>
    <style>${TUTORIAL_STYLE}</style>
  </head>`;
}

function topBar(language) {
  const strings = TUTORIAL_STRINGS[language];
  return `<header class="top">
    <a class="brand" href="${strings.home}"><img src="/assets/layerling/layerling-logo.svg" alt="" width="36" height="36">3DnaKlik <small>${escapeHtml(strings.product.replace(/^3DnaKlik /, ""))}</small></a>
    <nav aria-label="${escapeHtml(strings.product)}">
      <a href="${listPath(language)}">${escapeHtml(strings.tutorials)}</a>
      <a href="${strings.guide}">${escapeHtml(strings.userGuide)}</a>
      <a class="button button-primary" href="${editorLink(language)}">${ICONS.plus}${escapeHtml(strings.openEditor)}</a>
    </nav>
  </header>`;
}

function footer(language) {
  const strings = TUTORIAL_STRINGS[language];
  return `<footer>
    <nav>
      <a href="${strings.home}">${escapeHtml(strings.product)}</a>
      <a href="${listPath(language)}">${escapeHtml(strings.tutorials)}</a>
      <a href="${strings.guide}">${escapeHtml(strings.userGuide)}</a>
      <a href="${quoteLink(language, "footer")}" rel="noopener">${escapeHtml(strings.footerQuote)}</a>
      <a href="https://github.com/flisko/3dnaklik-editor" rel="noopener">${escapeHtml(strings.footerSource)}</a>
      <a href="https://3dnaklik.si/sl/about" rel="noopener">Imprint</a>
      <a href="https://3dnaklik.si/sl/privacy" rel="noopener">${language === "sl" ? "Zasebnost" : "Privacy"}</a>
    </nav>
    <p>${escapeHtml(strings.footerTrademark)}</p>
  </footer>`;
}

function card(language, version) {
  const strings = TUTORIAL_STRINGS[language];
  const facts = [strings.level[version.level] ?? "", version.time ?? ""].filter(Boolean).join(", ");
  return `<li><a href="${pagePath(language, version.slug)}"><b>${escapeHtml(version.title)}</b><span>${escapeHtml(version.summary)}</span>${facts ? `<em>${escapeHtml(facts)}</em>` : ""}</a></li>`;
}

/** The rendered body with the "follow along" box after its first paragraph, the short answer the page opens with. */
function withTryBox(html, language) {
  const strings = TUTORIAL_STRINGS[language];
  const box = `<aside class="box" aria-labelledby="try-title"><h2 id="try-title">${escapeHtml(strings.tryTitle)}</h2><p>${escapeHtml(strings.tryText)}</p><a class="button button-primary" href="${editorLink(language)}">${ICONS.plus}${escapeHtml(strings.openEditorFree)}</a></aside>`;
  const end = html.indexOf("</p>");
  return end === -1 ? box + html : `${html.slice(0, end + 4)}\n${box}\n${html.slice(end + 4)}`;
}

export function renderTutorialPage({ version, twin, related, messages }) {
  const { language } = version;
  const strings = TUTORIAL_STRINGS[language];
  const path = pagePath(language, version.slug);
  const alternates = { [language]: path };
  if (twin) alternates[twin.language] = pagePath(twin.language, twin.slug);
  alternates["x-default"] = alternates.en ?? path;
  let rendered;
  try {
    rendered = renderBlocks(version.body, { language, messages, values: {}, icons: {}, references: { uiKeys: new Set(), shots: new Set(), chapters: new Set() } });
  } catch (error) {
    throw new Error(`content/tutorials/${version.id}/${language}.md: ${error.message}`);
  }
  const url = `${SITE}${path}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: version.title,
        description: version.description,
        inLanguage: strings.htmlLang,
        datePublished: version.published ?? version.updated,
        dateModified: version.updated,
        url,
        mainEntityOfPage: url,
        image: SOCIAL_CARD,
        proficiencyLevel: version.level === "intermediate" ? "Expert" : "Beginner",
        author: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "3DnaKlik", url: "https://3dnaklik.si/" },
        publisher: { "@id": ORGANIZATION_ID },
        about: { "@id": `${SITE}/#app` },
        isPartOf: { "@id": `${SITE}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: strings.breadcrumbHome, item: `${SITE}${strings.home}` },
          { "@type": "ListItem", position: 2, name: strings.tutorials, item: `${SITE}${listPath(language)}` },
          { "@type": "ListItem", position: 3, name: version.title, item: url },
        ],
      },
    ],
  };
  // Each fact as HTML: the byline links the author, the date is a <time>.
  const facts = [
    `${escapeHtml(strings.byline)} <a href="https://3dnaklik.si/${language}/" rel="author">3DnaKlik</a>`,
    version.level ? escapeHtml(strings.level[version.level]) : null,
    version.time ? escapeHtml(`${strings.readingTime}: ${version.time}`) : null,
    `${escapeHtml(strings.updated)}: <time datetime="${version.updated}">${formatDate(language, version.updated)}</time>`,
  ].filter(Boolean);
  return `<!doctype html>
<html lang="${strings.htmlLang}">
  ${head({ language, title: `${version.title} | 3DnaKlik`, description: version.description, path, alternates, structuredData })}
  <body>
  ${topBar(language)}
  <main>
    <nav class="crumbs" aria-label="Breadcrumb"><ol>
      <li><a href="${strings.home}">${escapeHtml(strings.breadcrumbHome)}</a></li>
      <li><a href="${listPath(language)}">${escapeHtml(strings.tutorials)}</a></li>
      <li aria-current="page">${escapeHtml(version.title)}</li>
    </ol></nav>
    <article>
      <h1>${escapeHtml(version.title)}</h1>
      <ul class="facts">${facts.map((fact) => `<li>${fact}</li>`).join("")}</ul>
      <div class="article">
${withTryBox(rendered.html, language)}
      </div>
      <aside class="box box-print" aria-labelledby="print-title">
        <h2 id="print-title">${escapeHtml(strings.printTitle)}</h2>
        <p>${escapeHtml(strings.printText)}</p>
        <a class="button button-primary" href="${quoteLink(language, version.id)}" rel="noopener">${ICONS.printer}${escapeHtml(strings.printCta)}</a>
        <a class="button button-secondary" href="${editorLink(language)}">${escapeHtml(strings.openEditor)}</a>
      </aside>
    </article>
    ${related.length ? `<section class="related" aria-labelledby="related-title"><h2 id="related-title">${escapeHtml(strings.related)}</h2><ul class="cards">${related.map((entry) => card(language, entry)).join("")}</ul></section>` : ""}
  </main>
  ${footer(language)}
  </body>
</html>
`;
}

export function renderTutorialList({ language, versions, otherHasList }) {
  const strings = TUTORIAL_STRINGS[language];
  const path = listPath(language);
  const alternates = { [language]: path };
  if (otherHasList) alternates[strings.other.lang] = strings.other.href;
  alternates["x-default"] = alternates.en ?? path;
  const url = `${SITE}${path}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: strings.listTitle,
        description: strings.listDescription,
        inLanguage: strings.htmlLang,
        isPartOf: { "@id": `${SITE}/#website` },
        about: { "@id": `${SITE}/#app` },
        publisher: { "@id": ORGANIZATION_ID },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: versions.map((version, index) => ({ "@type": "ListItem", position: index + 1, url: `${SITE}${pagePath(language, version.slug)}`, name: version.title })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: strings.breadcrumbHome, item: `${SITE}${strings.home}` },
          { "@type": "ListItem", position: 2, name: strings.tutorials, item: url },
        ],
      },
    ],
  };
  return `<!doctype html>
<html lang="${strings.htmlLang}">
  ${head({ language, title: `${strings.listTitle} | 3DnaKlik`, description: strings.listDescription, path, alternates, structuredData, type: "website" })}
  <body>
  ${topBar(language)}
  <main>
    <nav class="crumbs" aria-label="Breadcrumb"><ol>
      <li><a href="${strings.home}">${escapeHtml(strings.breadcrumbHome)}</a></li>
      <li aria-current="page">${escapeHtml(strings.tutorials)}</li>
    </ol></nav>
    <h1>${escapeHtml(strings.listHeading)}</h1>
    <p class="lead">${escapeHtml(strings.listLead)}</p>
    <section class="list" aria-label="${escapeHtml(strings.tutorials)}"><ul class="cards">${versions.map((version) => card(language, version)).join("")}</ul></section>
    <aside class="box box-print" aria-labelledby="print-title">
      <h2 id="print-title">${escapeHtml(strings.printTitle)}</h2>
      <p>${escapeHtml(strings.printText)}</p>
      <a class="button button-primary" href="${quoteLink(language, "tutorial-list")}" rel="noopener">${ICONS.printer}${escapeHtml(strings.printCta)}</a>
      <a class="button button-secondary" href="${editorLink(language)}">${escapeHtml(strings.openEditor)}</a>
    </aside>
    ${otherHasList ? `<p class="other"><a href="${strings.other.href}" hreflang="${strings.other.lang}" lang="${strings.other.lang}">${escapeHtml(strings.other.text)}</a></p>` : ""}
  </main>
  ${footer(language)}
  </body>
</html>
`;
}

/** The sitemap entries for the tutorials, in the shape build-guide.mjs writes. */
export function tutorialSitemapEntries(tutorials) {
  const entries = [];
  const lists = LANGUAGES.filter((language) => tutorials.some((tutorial) => tutorial.versions[language]));
  const listAlternates = Object.fromEntries(lists.map((language) => [TUTORIAL_STRINGS[language].htmlLang, listPath(language)]));
  if (listAlternates.en) listAlternates["x-default"] = listAlternates.en;
  for (const language of lists) {
    const newest = tutorials.map((tutorial) => tutorial.versions[language]?.updated).filter(Boolean).sort().at(-1);
    entries.push({ path: listPath(language), alternates: listAlternates, lastmod: newest });
  }
  for (const tutorial of tutorials) {
    const alternates = Object.fromEntries(Object.values(tutorial.versions).map((version) => [TUTORIAL_STRINGS[version.language].htmlLang, pagePath(version.language, version.slug)]));
    if (alternates.en) alternates["x-default"] = alternates.en;
    for (const version of Object.values(tutorial.versions)) entries.push({ path: pagePath(version.language, version.slug), alternates, lastmod: version.updated });
  }
  return entries;
}

function sitemapEntry({ path, alternates, lastmod }) {
  const links = Object.entries(alternates).map(([code, href]) => `\n    <xhtml:link rel="alternate" hreflang="${code}" href="${SITE}${href}"/>`).join("");
  return `  <url>\n    <loc>${SITE}${path}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}${links}\n  </url>`;
}

/**
 * /llms.txt: what the editor is and where its pages are, in the community format (llmstxt.org) that some AI tools
 * read. Search engines do not use it (Google says so); it costs nothing and is built from the same tutorials, so it
 * cannot go stale. Facts only, as the start page states them (forkLanding.ts).
 */
export function renderLlmsTxt(tutorials) {
  const list = (language) =>
    tutorials
      .map((tutorial) => tutorial.versions[language])
      .filter(Boolean)
      .map((version) => `- [${version.title}](${SITE}${pagePath(language, version.slug)}): ${version.summary}`)
      .join("\n");
  return `# 3DnaKlik 3D Editor

> A free 3D CAD program for 3D printing that runs in the browser, made by 3DnaKlik, a 3D printing service in Slovenia. No account and nothing to install; designs are saved in the browser on the user's own computer. A finished part can be exported or sent to 3DnaKlik for an instant print quote.

- Address: ${SITE}/ (English), ${SITE}/sl/ (Slovenian). The editor itself is translated into 27 languages.
- Price: free. Printing by 3DnaKlik is paid separately: prints from 4 €, parts up to 325 × 320 × 320 mm in one piece, delivery across Slovenia.
- Opens: STL, 3MF, OBJ, STEP, SVG and DXF files, and its own saved designs.
- Exports: STL, 3MF and OBJ (with colours), STEP, SVG, DXF and a 1:1 drawing as PDF.
- Tools: shapes and holes on a workplane, grouping, fillets and chamfers, hollowing, sketches (extrude, revolve, sweep, loft), metric, inch and pipe threads, screws, nuts, heat-set insert holes, snap-fit lids, print-in-place hinges, gears, Gridfinity bins and a print check for thin walls, floating parts and overhangs.
- Source: open source under AGPL-3.0 (https://github.com/flisko/3dnaklik-editor), built on the open-source editor layerling.
- Company: 3DnaKlik (https://3dnaklik.si/), 3D printing in Slovenia. Print quote: https://3dnaklik.si/en/quote (English), https://3dnaklik.si/sl/quote (Slovenian).

## Tutorials

${list("en")}

## Vodiči (Slovenian tutorials)

${list("sl")}

## User guide

- [User guide](${SITE}/guide/index.html): every tool explained, with pictures
- [Keyboard shortcuts](${SITE}/guide/shortcuts.html)
- [Questions and answers](${SITE}/guide/faq.html)
- [Navodila (Slovenian user guide)](${SITE}/navodila/index.html)
`;
}

export async function buildTutorials({ log = console.log } = {}) {
  const tutorials = await readTutorials();
  const messagesByLanguage = Object.fromEntries(await Promise.all(LANGUAGES.map(async (language) => [language, brandMessages(language, await loadMessages(language))])));
  for (const language of LANGUAGES) await rm(join(publicRoot, TUTORIAL_STRINGS[language].dir), { recursive: true, force: true });
  let pages = 0;
  for (const language of LANGUAGES) {
    const versions = tutorials.map((tutorial) => tutorial.versions[language]).filter(Boolean);
    if (!versions.length) continue;
    const outputRoot = join(publicRoot, TUTORIAL_STRINGS[language].dir);
    await mkdir(outputRoot, { recursive: true });
    for (const [index, version] of versions.entries()) {
      const twin = Object.values(tutorials.find((tutorial) => tutorial.id === version.id).versions).find((other) => other.language !== language) ?? null;
      // The next ones in the list (wrapping round), so every page leads to others and no page is a dead end.
      const related = [1, 2, 3].map((step) => versions[(index + step) % versions.length]).filter((entry) => entry !== version);
      const html = renderTutorialPage({ version, twin, related: [...new Set(related)], messages: messagesByLanguage[language] });
      await writeFile(join(outputRoot, `${version.slug}.html`), html);
      pages += 1;
    }
    const otherLanguage = TUTORIAL_STRINGS[language].other.lang;
    const otherHasList = tutorials.some((tutorial) => tutorial.versions[otherLanguage]);
    await writeFile(join(outputRoot, "index.html"), renderTutorialList({ language, versions, otherHasList }));
    pages += 1;
  }
  // Into the sitemap the guide build wrote (build-guide.mjs, sitemapPages in guide-brand.mjs), before its end.
  const sitemapFile = join(publicRoot, "sitemap.xml");
  if (existsSync(sitemapFile) && tutorials.length) {
    const sitemap = await readFile(sitemapFile, "utf8");
    const entries = tutorialSitemapEntries(tutorials).map(sitemapEntry).join("\n");
    await writeFile(sitemapFile, sitemap.replace("</urlset>", `${entries}\n</urlset>`));
  }
  await writeFile(join(publicRoot, "llms.txt"), renderLlmsTxt(tutorials));
  log(`Tutorials: ${pages} pages built, and llms.txt`);
  return { tutorials, pages };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await buildTutorials();
}
