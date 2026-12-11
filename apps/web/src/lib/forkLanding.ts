import type { Language } from "@/lib/languages";

/**
 * 3DnaKlik fork: the start page as a landing page (README "3DnaKlik fork", "Start page and search").
 *
 * English lives at /, Slovenian at /sl/ (app/sl/page.tsx). Both are the whole editor; the address only decides the
 * language of the page that is exported as HTML, so a search engine or link preview that runs no JavaScript reads a
 * real page in that language. Every other language reads the English words here, as it does in the footer.
 *
 * Keep the claims in step with the editor and with 3dnaklik.si: the price from 4 €, the H2C's 325 × 320 × 320 mm,
 * the quote taking STL and 3MF. No React here: layout.tsx and the export scripts read it too.
 */

export type LandingLanguage = "en" | "sl";
export const LANDING_LANGUAGES: readonly LandingLanguage[] = ["en", "sl"];

export const SITE_ORIGIN = "https://tools.3dnaklik.si";
export const MAIN_SITE_URL = "https://3dnaklik.si/";
/** The main site's own LocalBusiness (3dnaklik.si, `@id` …/#business): one entity on both sites, its details there. */
export const ORGANIZATION_ID = "https://3dnaklik.si/#business";
export const SOURCE_URL = "https://github.com/flisko/3dnaklik-editor";
export const UPSTREAM_URL = "https://github.com/henmedia/layerling";
export const SOCIAL_CARD_PATH = "/assets/layerling/layerling-social.png";

/** Where each language's start page and tutorial list live. */
export const LANDING_PATH: Readonly<Record<LandingLanguage, string>> = { en: "/", sl: "/sl/" };
export const TUTORIALS_PATH: Readonly<Record<LandingLanguage, string>> = { en: "/tutorials/", sl: "/vodici/" };
export const GUIDE_PATH: Readonly<Record<LandingLanguage, string>> = { en: "/guide/index.html", sl: "/navodila/index.html" };
export const SHORTCUTS_PATH: Readonly<Record<LandingLanguage, string>> = { en: "/guide/shortcuts.html", sl: "/navodila/bliznjice.html" };

/** The editor's own screenshot at the top of the page (public/assets/3dnaklik/landing/). */
export const HERO_SHOT = {
  src: "/assets/3dnaklik/landing/editor-1600.webp",
  srcSet: "/assets/3dnaklik/landing/editor-960.webp 960w, /assets/3dnaklik/landing/editor-1600.webp 1600w",
  width: 1600,
  height: 1000,
} as const;

/**
 * The film at the top of the page, one per language: AI building a desk organizer in the editor from one sentence,
 * recorded in the editor and sped up, a seamless loop. Its poster is its first frame (the empty "What do you want to
 * make?" card), so a visitor who does not play it still sees where to start.
 */
export const HERO_VIDEO: Readonly<Record<LandingLanguage, { src: string; poster: string; width: number; height: number; duration: string }>> = {
  en: { src: "/assets/3dnaklik/landing/ai-build-en.mp4", poster: "/assets/3dnaklik/landing/ai-build-en.webp", width: 1280, height: 800, duration: "PT18S" },
  sl: { src: "/assets/3dnaklik/landing/ai-build-sl.mp4", poster: "/assets/3dnaklik/landing/ai-build-sl.webp", width: 1280, height: 800, duration: "PT18S" },
};
/** When the film was recorded, for its markup. */
export const HERO_VIDEO_DATE = "2026-12-11";

/** The language a page of this installation is written in: Slovenian, or English for everyone else. */
export function landingLanguage(language: Language | string | null | undefined): LandingLanguage {
  return language === "sl" ? "sl" : "en";
}

/** Whether an address is the Slovenian start page. */
export function isSlovenianStartPath(pathname: string): boolean {
  return /^\/sl(?:\/|$)/.test(pathname);
}

/**
 * Where the start page belongs once the language changed: /sl/ for Slovenian, / for every other language. Null when
 * the address is no start page (the editor's own addresses go through "/?editor=1...") or already the right one.
 */
export function startPathFor(pathname: string, language: Language | string): string | null {
  const onStart = pathname === "/" || isSlovenianStartPath(pathname);
  if (!onStart) return null;
  const wanted = LANDING_PATH[landingLanguage(language)];
  return pathname === wanted ? null : wanted;
}

/**
 * Head script, run right after the language boot script (which has set <html lang>). It tells the exported page what
 * this visit is, before the first paint, so the landing never flashes where it does not belong:
 * - data-start="app": the address opens the editor (the main site's /?editor=1&resume=1); the landing stays hidden;
 * - data-start="redirect": the Slovenian page is the right one (the language came from this browser, not from the
 *   address), and the page moves there at once; ?lang=en on a link to / is how someone asks for English instead;
 * - data-start="designs": the start page shows the designs, not the landing (lib/forkStartView.ts says when: ?designs,
 *   the designs already asked for in this tab, the installed app). Designs merely stored here do not count: a visit
 *   to / is a visit to the website, and the landing leads on to them.
 * The session key is lib/forkStartView.ts START_VIEW_KEY (a test holds the two together).
 */
export const START_BOOT_SCRIPT = `try{var d=document.documentElement,u=new URL(location.href),s=u.searchParams;if(s.get("editor")==="1"||s.has("codexBooleanCase")){d.setAttribute("data-start","app")}else if(u.pathname==="/"&&d.lang==="sl"){s.delete("lang");var r=s.toString();d.setAttribute("data-start","redirect");location.replace("/sl/"+(r?"?"+r:"")+u.hash)}else{var v=s.has("designs");try{v=v||sessionStorage.getItem("3dnaklik.startView")==="designs"}catch(e){}try{v=v||navigator.standalone===true||matchMedia("(display-mode: standalone), (display-mode: window-controls-overlay), (display-mode: minimal-ui)").matches}catch(e){}if(v)d.setAttribute("data-start","designs")}}catch(e){}`;

type Meta = { name: string; title: string; description: string; ogLocale: string };

export const LANDING_META: Readonly<Record<LandingLanguage, Meta>> = {
  en: {
    name: "3DnaKlik 3D Editor",
    title: "Free Online 3D CAD for 3D Printing | 3DnaKlik 3D Editor",
    description:
      "Free 3D CAD in your browser, no account: shapes, holes, fillets and threads. Export STL, 3MF or STEP, or get an instant print price from 3DnaKlik.",
    ogLocale: "en_US",
  },
  sl: {
    name: "3DnaKlik 3D urejevalnik",
    title: "Brezplačno 3D modeliranje za 3D tisk v brskalniku | 3DnaKlik",
    description:
      "Spletni 3D program brez prijave in namestitve: oblike, luknje, zaobljeni robovi, navoji. Izvozi STL, 3MF ali STEP ali takoj izračunaj ceno tiska.",
    ogLocale: "sl_SI",
  },
};

export type FeatureIcon = "shapes" | "edges" | "sketch" | "threads" | "print" | "files";

export type LandingCopy = {
  tagline: string;
  heroTitle: string;
  heroLead: string;
  startDesign: string;
  /** The hero's prompt: its visible label, its example and its button. */
  promptLabel: string;
  promptPlaceholder: string;
  promptBuild: string;
  /** Shown when the prompt is there but too short to build from. */
  promptShort: string;
  openFile: string;
  openFileHint: string;
  /** For a visitor with designs stored here: the last one by name, all of them, and the two ways to start. */
  continueDesign: string;
  myDesigns: string;
  orStart: readonly [string, string, string, string, string];
  trust: readonly string[];
  /** The hero's film: what it shows (for screen readers and search), its short caption, its two buttons, its title. */
  videoAlt: string;
  videoCaption: string;
  videoPlay: string;
  videoPause: string;
  videoName: string;
  stepsTitle: string;
  steps: readonly { title: string; body: string }[];
  featuresTitle: string;
  featuresLead: string;
  features: readonly { icon: FeatureIcon; title: string; body: string }[];
  printTitle: string;
  printBody: string;
  printPoints: readonly string[];
  printCta: string;
  printHint: string;
  faqTitle: string;
  faq: readonly { q: string; a: string }[];
  learnTitle: string;
  learn: { tutorials: [string, string]; guide: [string, string]; shortcuts: [string, string]; source: [string, string] };
  otherLanguage: { label: string; text: string; href: string; hreflang: LandingLanguage };
  opening: string;
  featureList: readonly string[];
};

export const LANDING_COPY: Readonly<Record<LandingLanguage, LandingCopy>> = {
  en: {
    tagline: "Free 3D CAD for 3D printing — order the print in one click",
    heroTitle: "Free 3D CAD for 3D printing, right in your browser",
    heroLead:
      "Put shapes on the workplane, cut holes, round the edges, add threads and text. No account and nothing to install. When your part is ready, export STL, 3MF or STEP, or send it to 3DnaKlik for an instant print price.",
    startDesign: "Start a new design",
    promptLabel: "Describe a part and AI builds it in the editor.",
    promptPlaceholder: "e.g. a wall hook for a 2 kg bag",
    promptBuild: "Build",
    promptShort: "Describe it in a few more words.",
    openFile: "Open a file",
    openFileHint: "STL, 3MF, OBJ, STEP, SVG or DXF, or a design you saved before",
    continueDesign: "Continue",
    myDesigns: "My designs",
    orStart: ["Or ", "start a new design", " or ", "open a file", "."],
    trust: ["Free, no account", "Nothing to install", "Your designs stay on your computer"],
    videoAlt:
      "Video: in the 3DnaKlik 3D Editor someone types “A desk organizer with three compartments, 120 mm wide” and picks an editable part for 3 credits. AI builds it step by step: a box 120 × 70 × 80 mm, rounded upright corners, 2.4 mm walls and two dividers. The print check finds no problems and the order a print button is ready.",
    videoCaption: "AI builds a desk organizer from one sentence. Sped up.",
    videoPlay: "Play the video",
    videoPause: "Pause the video",
    videoName: "AI builds a desk organizer in the 3DnaKlik 3D Editor",
    stepsTitle: "From idea to printed part in three steps",
    steps: [
      {
        title: "Design it",
        body: "Drag shapes onto the plate, turn some into holes and group them. Type exact sizes where they matter, or open a model you already have and change it.",
      },
      {
        title: "Send it to 3DnaKlik",
        body: "Open Export, pick STL or 3MF and press Send to 3DnaKlik. The quote opens with your model already in it.",
      },
      {
        title: "Get it printed",
        body: "Choose material, colour and quality. A real slicer works out the exact price, and nothing is ordered until you check out.",
      },
    ],
    featuresTitle: "Everything a printable part needs",
    featuresLead: "Simple enough for a first design, exact enough for parts that have to fit.",
    features: [
      {
        icon: "shapes",
        title: "Shapes and holes",
        body: "Boxes, cylinders, text and over a hundred ready-made parts and tools. Any shape can become a hole: for screws, slots or magnets.",
      },
      {
        icon: "edges",
        title: "Rounded and chamfered edges",
        body: "Fillet or chamfer any edge and change it later. Hollow a body to an even wall for boxes, cups and cases.",
      },
      {
        icon: "sketch",
        title: "Sketches",
        body: "Draw a profile with exact lengths and angles, then extrude, revolve, sweep or loft it into a solid. A photo can be traced into lines.",
      },
      {
        icon: "threads",
        title: "Threads and moving parts",
        body: "Metric, inch and pipe threads, screws and nuts, holes for heat-set inserts, lids that snap shut, print-in-place hinges and gears.",
      },
      {
        icon: "print",
        title: "Ready for the printer",
        body: "A print check finds thin walls and floating parts and marks overhangs. More than 230 printer plates are built in, ours too: the Bambu Lab H2C.",
      },
      {
        icon: "files",
        title: "Files in, files out",
        body: "Import STL, OBJ, 3MF, STEP, SVG and DXF. Export STL, 3MF and OBJ with colours, STEP, SVG, DXF or a 1:1 drawing as PDF.",
      },
    ],
    printTitle: "Have it printed by 3DnaKlik",
    printBody:
      "3DnaKlik is a 3D printing service in Slovenia that delivers across the EU. Send your model straight from the editor and the quote shows the price in about 30 seconds, worked out by a real slicer.",
    printPoints: ["Prints from 4 €", "Parts up to 325 × 320 × 320 mm in one piece", "Delivery across the EU"],
    printCta: "Get a print quote",
    printHint: "Already have an STL or 3MF? Upload it to the quote directly.",
    faqTitle: "Questions and answers",
    faq: [
      {
        q: "Is the 3DnaKlik 3D Editor free?",
        a: "Yes. Designing, importing and exporting are free, with no account and no time limit. You only pay if you order a print from 3DnaKlik.",
      },
      {
        q: "Do I need an account or an installation?",
        a: "No. The editor runs in a current browser on a computer or tablet. If you like, you can install it as an app from the browser; it then starts like a normal program and also works without internet.",
      },
      {
        q: "Where are my designs saved?",
        a: "In your browser, on your own device. Nothing is uploaded while you work: a model only leaves your device when you export it or press Send to 3DnaKlik. Now and then, use Back up all on the start page to keep a copy in one file.",
      },
      {
        q: "Which file formats can I open and export?",
        a: "You can open STL, OBJ, 3MF, STEP, SVG and DXF files, and pictures to trace into lines. You can export STL, 3MF, OBJ, STEP, SVG, DXF and a 1:1 drawing as PDF. The 3DnaKlik quote takes STL and 3MF.",
      },
      {
        q: "How do I get my design printed?",
        a: "In the editor, open Export, choose STL or 3MF and press Send to 3DnaKlik. The quote opens with your model. Pick material, colour and quality, and order if the price suits you. Nothing is ordered until you check out.",
      },
      {
        q: "How big can a printed part be?",
        a: "Up to 325 × 320 × 320 mm in one piece, the build volume of the Bambu Lab H2C that 3DnaKlik prints on. A larger object can be split into parts in the editor and joined after printing.",
      },
      {
        q: "Is it like Tinkercad?",
        a: "The basic controls are deliberately the same: drag shapes onto the workplane, make holes, group, align and mirror. On top of that you get exact fillets and chamfers, sketches, threads and STEP export.",
      },
      {
        q: "Does it work on a tablet or phone?",
        a: "It works best on a computer with a mouse. Tablets work too, with touch or a pen. On a phone the screen is small for modelling.",
      },
      {
        q: "Who makes the 3DnaKlik 3D Editor?",
        a: "3DnaKlik, a 3D printing service from Slovenia. The editor is based on layerling, an open-source CAD editor, and its own source code is public under the AGPL-3.0 licence.",
      },
    ],
    learnTitle: "Learn the editor",
    learn: {
      tutorials: ["Tutorials", "Step by step: a first part, a name keychain, threads, a box with a lid"],
      guide: ["User guide", "Every tool explained, with pictures"],
      shortcuts: ["Keyboard shortcuts", "Every key at a glance"],
      source: ["Source code", "Open source on GitHub, AGPL-3.0"],
    },
    otherLanguage: { label: "Slovenščina", text: "Ta stran v slovenščini", href: "/sl/", hreflang: "sl" },
    opening: "Opening the editor",
    featureList: [
      "Shapes, holes and grouping on a workplane",
      "Fillets and chamfers on any edge",
      "Hollowing to an even wall",
      "Sketches: extrude, revolve, sweep and loft",
      "Metric, inch and pipe threads, screws, nuts and inserts",
      "Print check for thin walls, floating parts and overhangs",
      "Import STL, OBJ, 3MF, STEP, SVG and DXF",
      "Export STL, 3MF, OBJ, STEP, SVG, DXF and PDF drawings",
      "Send to 3DnaKlik for an instant 3D print quote",
    ],
  },
  sl: {
    tagline: "Brezplačno 3D-modeliranje za 3D tisk — tisk naročiš z enim klikom",
    heroTitle: "Brezplačno 3D modeliranje za 3D tisk, kar v brskalniku",
    heroLead:
      "Postavi oblike na delovno ravnino, izreži luknje, zaobli robove, dodaj navoje in napise. Brez prijave in brez namestitve. Ko je model pripravljen, ga izvozi v STL, 3MF ali STEP ali pa ga pošlji v 3DnaKlik in takoj izveš ceno tiska.",
    startDesign: "Začni nov model",
    promptLabel: "Opiši del in AI ga zgradi v urejevalniku.",
    promptPlaceholder: "npr. stenski kavelj za torbo do 2 kg",
    promptBuild: "Zgradi",
    promptShort: "Opiši ga z nekaj več besedami.",
    openFile: "Odpri datoteko",
    openFileHint: "STL, 3MF, OBJ, STEP, SVG ali DXF ali že shranjen model",
    continueDesign: "Nadaljuj",
    myDesigns: "Moji modeli",
    orStart: ["Lahko pa ", "začneš nov model", " ali ", "odpreš datoteko", "."],
    trust: ["Brezplačno, brez prijave", "Brez namestitve", "Modeli ostanejo na tvojem računalniku"],
    videoAlt:
      "Video: v 3DnaKlik 3D urejevalniku nekdo vpiše »Namizni organizator s tremi predelki, širok 120 mm« in izbere urejljiv del za 3 kredite. AI ga zgradi korak za korakom: kvader 120 × 70 × 80 mm, zaobljeni pokončni vogali, 2,4 mm debele stene in dve pregradi. Preverjanje tiska ne najde težav in gumb za naročilo tiska je pripravljen.",
    videoCaption: "AI iz enega stavka zgradi namizni organizator. Pospešeno.",
    videoPlay: "Predvajaj video",
    videoPause: "Ustavi video",
    videoName: "AI zgradi namizni organizator v 3DnaKlik 3D urejevalniku",
    stepsTitle: "Od ideje do natisnjenega izdelka v treh korakih",
    steps: [
      {
        title: "Oblikuj",
        body: "Povleci oblike na ploščo, nekatere spremeni v luknje in jih združi. Kjer so mere pomembne, jih natančno vpiši, ali pa odpri model, ki ga že imaš, in ga spremeni.",
      },
      {
        title: "Pošlji v 3DnaKlik",
        body: "Odpri Izvozi, izberi STL ali 3MF in klikni Pošlji v 3DnaKlik. Ponudba se odpre s tvojim modelom.",
      },
      {
        title: "Natisni",
        body: "Izberi material, barvo in kakovost. Pravi rezalnik izračuna natančno ceno, naročeno pa ni nič, dokler ne zaključiš nakupa.",
      },
    ],
    featuresTitle: "Vse, kar potrebuje model za tisk",
    featuresLead: "Dovolj preprosto za prvi model in dovolj natančno za dele, ki se morajo prilegati.",
    features: [
      {
        icon: "shapes",
        title: "Oblike in luknje",
        body: "Kocke, valji, besedilo in več kot sto pripravljenih delov in orodij. Vsaka oblika lahko postane luknja: za vijake, utore ali magnete.",
      },
      {
        icon: "edges",
        title: "Zaobljeni in posneti robovi",
        body: "Zaobli ali posnemi katerikoli rob in ga pozneje spremeni. Telo izdolbi na enakomerno debelo steno za škatle, lončke in ohišja.",
      },
      {
        icon: "sketch",
        title: "Skice",
        body: "Nariši profil z natančnimi dolžinami in koti ter ga izvleci, zavrti, povleci po poti ali poveži v telo. Fotografijo lahko pretvoriš v črte.",
      },
      {
        icon: "threads",
        title: "Navoji in gibljivi deli",
        body: "Metrični, colski in cevni navoji, vijaki in matice, luknje za vložke z navojem, pokrovi na zaskok, tečaji, natisnjeni v enem kosu, in zobniki.",
      },
      {
        icon: "print",
        title: "Pripravljeno za tiskalnik",
        body: "Preverjanje tiska najde tanke stene in lebdeče dele ter označi previse. Vgrajenih je več kot 230 tiskalnih plošč, tudi naša: Bambu Lab H2C.",
      },
      {
        icon: "files",
        title: "Datoteke noter in ven",
        body: "Uvozi STL, OBJ, 3MF, STEP, SVG in DXF. Izvozi STL, 3MF in OBJ z barvami, STEP, SVG, DXF ali risbo v merilu 1 : 1 kot PDF.",
      },
    ],
    printTitle: "Natisni ga pri 3DnaKlik",
    printBody:
      "3DnaKlik je storitev 3D tiska v Sloveniji z dostavo po vsej EU. Model pošlji naravnost iz urejevalnika in ponudba v približno 30 sekundah pokaže ceno, ki jo izračuna pravi rezalnik.",
    printPoints: ["Tisk že od 4 €", "Deli do 325 × 320 × 320 mm v enem kosu", "Dostava po vsej EU"],
    printCta: "Izračunaj ceno tiska",
    printHint: "Že imaš STL ali 3MF? Naloži ga naravnost v ponudbo.",
    faqTitle: "Pogosta vprašanja",
    faq: [
      {
        q: "Je 3DnaKlik 3D urejevalnik brezplačen?",
        a: "Da. Oblikovanje, uvoz in izvoz so brezplačni, brez prijave in brez časovne omejitve. Plačaš le, če pri 3DnaKlik naročiš tisk.",
      },
      {
        q: "Potrebujem račun ali namestitev?",
        a: "Ne. Urejevalnik deluje v sodobnem brskalniku na računalniku ali tablici. Če želiš, ga iz brskalnika namestiš kot aplikacijo; potem se zažene kot običajen program in deluje tudi brez interneta.",
      },
      {
        q: "Kje so shranjeni moji modeli?",
        a: "V tvojem brskalniku, na tvoji napravi. Med delom se nič ne nalaga na strežnik: model zapusti napravo šele, ko ga izvoziš ali klikneš Pošlji v 3DnaKlik. Občasno na začetni strani klikni Prenesi vse, da imaš kopijo v eni datoteki.",
      },
      {
        q: "Katere formate lahko odprem in izvozim?",
        a: "Odpreš lahko datoteke STL, OBJ, 3MF, STEP, SVG in DXF, pa tudi slike, ki jih pretvoriš v črte. Izvoziš lahko STL, 3MF, OBJ, STEP, SVG, DXF in risbo 1 : 1 kot PDF. Ponudba 3DnaKlik sprejme STL in 3MF.",
      },
      {
        q: "Kako dam model natisniti?",
        a: "V urejevalniku odpri Izvozi, izberi STL ali 3MF in klikni Pošlji v 3DnaKlik. Ponudba se odpre s tvojim modelom. Izberi material, barvo in kakovost ter naroči, če ti cena ustreza. Nič ni naročeno, dokler ne zaključiš nakupa.",
      },
      {
        q: "Kako velik je lahko natisnjen del?",
        a: "Do 325 × 320 × 320 mm v enem kosu, kolikor meri delovni prostor tiskalnika Bambu Lab H2C, na katerem tiska 3DnaKlik. Večji predmet lahko v urejevalniku razdeliš na dele in jih po tisku sestaviš.",
      },
      {
        q: "Je podoben Tinkercadu?",
        a: "Osnovno upravljanje je namenoma enako: oblike povlečeš na delovno ravnino, delaš luknje, združuješ, poravnavaš in zrcališ. Poleg tega dobiš natančno zaobljene in posnete robove, skice, navoje in izvoz v STEP.",
      },
      {
        q: "Deluje na tablici ali telefonu?",
        a: "Najbolje deluje na računalniku z miško. Tablice delujejo tudi, z dotikom ali pisalom. Na telefonu je zaslon za modeliranje majhen.",
      },
      {
        q: "Kdo izdeluje 3DnaKlik 3D urejevalnik?",
        a: "3DnaKlik, storitev 3D tiska iz Slovenije. Urejevalnik temelji na odprtokodnem CAD urejevalniku layerling, njegova izvorna koda pa je javno dostopna pod licenco AGPL-3.0.",
      },
    ],
    learnTitle: "Spoznaj urejevalnik",
    learn: {
      tutorials: ["Vodiči", "Korak za korakom: prvi model, obesek z imenom, navoji, škatla s pokrovom"],
      guide: ["Navodila", "Vsa orodja razložena, s slikami"],
      shortcuts: ["Bližnjice na tipkovnici", "Vse tipke na enem mestu"],
      source: ["Izvorna koda", "Odprta koda na GitHubu, AGPL-3.0"],
    },
    otherLanguage: { label: "English", text: "This page in English", href: "/?lang=en", hreflang: "en" },
    opening: "Odpiram urejevalnik",
    featureList: [
      "Oblike, luknje in združevanje na delovni ravnini",
      "Zaobljeni in posneti robovi na katerem koli robu",
      "Izdolbljenje na enakomerno steno",
      "Skice: izvlek, vrtenje, poteg po poti in prehod",
      "Metrični, colski in cevni navoji, vijaki, matice in vložki",
      "Preverjanje tiska za tanke stene, lebdeče dele in previse",
      "Uvoz STL, OBJ, 3MF, STEP, SVG in DXF",
      "Izvoz STL, 3MF, OBJ, STEP, SVG, DXF in risb PDF",
      "Pošlji v 3DnaKlik za takojšnjo ceno 3D tiska",
    ],
  },
};

/**
 * What the page is, for search engines and AI assistants: the web application, the page about it, the site and the
 * company behind it, linked by @id. No FAQPage markup: the questions are on the page for people, which is what counts.
 */
export function landingStructuredData(language: LandingLanguage) {
  const meta = LANDING_META[language];
  const copy = LANDING_COPY[language];
  const pageUrl = `${SITE_ORIGIN}${LANDING_PATH[language]}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${SITE_ORIGIN}/#app`,
        name: meta.name,
        alternateName: language === "sl" ? LANDING_META.en.name : LANDING_META.sl.name,
        url: pageUrl,
        description: meta.description,
        applicationCategory: "DesignApplication",
        applicationSubCategory: "3D CAD",
        operatingSystem: "Windows, macOS, Linux, ChromeOS, iPadOS (web browser)",
        browserRequirements: "A current browser with WebGL 2 and WebAssembly",
        inLanguage: language,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        featureList: copy.featureList,
        screenshot: `${SITE_ORIGIN}${HERO_SHOT.src}`,
        image: `${SITE_ORIGIN}${SOCIAL_CARD_PATH}`,
        license: "https://www.gnu.org/licenses/agpl-3.0.html",
        isBasedOn: UPSTREAM_URL,
        sameAs: [SOURCE_URL],
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: meta.title,
        description: meta.description,
        inLanguage: language,
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        about: { "@id": `${SITE_ORIGIN}/#app` },
        primaryImageOfPage: `${SITE_ORIGIN}${HERO_SHOT.src}`,
        video: { "@id": `${pageUrl}#video` },
      },
      {
        "@type": "VideoObject",
        "@id": `${pageUrl}#video`,
        name: copy.videoName,
        description: copy.videoAlt.replace(/^Video: (.)/, (_, first: string) => first.toUpperCase()),
        thumbnailUrl: `${SITE_ORIGIN}${HERO_VIDEO[language].poster}`,
        contentUrl: `${SITE_ORIGIN}${HERO_VIDEO[language].src}`,
        uploadDate: HERO_VIDEO_DATE,
        duration: HERO_VIDEO[language].duration,
        width: HERO_VIDEO[language].width,
        height: HERO_VIDEO[language].height,
        inLanguage: language,
        isPartOf: { "@id": `${pageUrl}#webpage` },
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: LANDING_META.en.name,
        alternateName: LANDING_META.sl.name,
        inLanguage: ["en", "sl"],
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: "3DnaKlik",
        url: MAIN_SITE_URL,
        logo: `${SITE_ORIGIN}/assets/layerling/apple-touch-icon.png`,
        description:
          language === "sl"
            ? "3DnaKlik je storitev 3D tiska po naročilu v Sloveniji s takojšnjo spletno ponudbo in dostavo po vsej EU."
            : "3DnaKlik is an on-demand 3D printing service in Slovenia with an instant online quote and delivery across the EU.",
        // The main site ships to all 27 member states (SHIPPING_COUNTRIES in its lib/shipping.ts).
        areaServed: { "@type": "Place", name: "European Union" },
      },
    ],
  };
}
