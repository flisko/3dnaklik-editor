import { aiPanelName } from "@/lib/forkAiConfig";
import { aiLang, ENGINE_LABELS, ENGINE_LEGEND, PHOTO_ONLY_IMAGES, PRIVACY, privacyUrl, type AiLang } from "@/lib/forkAiFrontDoorText";

/**
 * 3DnaKlik fork: the words of the AI panel (components/ForkAi*.tsx), in English and Slovenian like forkFooter.ts; every
 * other interface language reads English. Pure: credit counts with the Slovenian plural forms, one plain sentence per
 * tool step of a build, a sentence and a next action per error code, and the print check's findings.
 */

// The language, the engine names, the privacy line and the photo check are written once, in forkAiFrontDoorText.ts: the
// front door's small chunk imports that file instead of this one. The panel's code keeps importing them from here.
export { aiLang, privacyUrl, type AiLang };

/** The Slovenian form for a count, by its last two digits: one (1), two (2), few (3, 4), other. */
function slPlural(n: number, [one, two, few, other]: readonly [string, string, string, string]): string {
  const rest = Math.abs(Math.trunc(n)) % 100;
  return rest === 1 ? one : rest === 2 ? two : rest === 3 || rest === 4 ? few : other;
}

/** "1 credit", "3 credits"; "1 kredit", "2 kredita", "3 krediti", "5 kreditov" (and 101 kredit, 102 kredita, ...). */
export function credits(n: number, lang: AiLang): string {
  if (lang === "en") return `${n} ${n === 1 ? "credit" : "credits"}`;
  return `${n} ${slPlural(n, ["kredit", "kredita", "krediti", "kreditov"])}`;
}

const TEXT = {
  en: {
    title: aiPanelName("en"),
    close: "Close Build with AI",
    collapse: "Collapse",
    expand: "Open Build with AI",
    // The collapsed tab's name while it builds: it holds the words the tab shows (tabBuilding).
    expandBuilding: "Open Build with AI · Building…",
    tabIdle: "AI",
    tabBuilding: "AI · Building…",
    composerPlaceholderFirst: "What do you want to make?",
    send: "Build",
    connecting: "Connecting to 3DnaKlik…",
    pitch: [
      "Describe a part and watch it being built, as editable CAD you can change.",
      "Turn a photo or drawing of a part into an editable part, or a photo of a figure into a 3D model.",
      "Order a print of the result.",
    ],
    signUpBonus: "Sign up and get 15 free credits.",
    signIn: {
      intro: "Sign in to build it. New accounts get 15 free credits.",
      google: "Continue with Google",
      apple: "Continue with Apple",
      orEmail: "or with email",
      emailLabel: "Email",
      emailPlaceholder: "you@example.com",
      sendCode: "Email me a code",
      sent: (email: string) => `We sent a 6-digit code to ${email}.`,
      codeLabel: "6-digit code",
      linkHint: "The email also has a link, if you'd rather click.",
      otherEmail: "Use a different email",
      popupWaiting: "Finish signing in in the window that opened.",
      useEmail: "Use email instead",
      kept: "Your request is kept. After you sign in, you confirm the price with one click.",
      timeout: "You're not signed in yet. Try again.",
      wrongCode: (n: number) => `Wrong code. ${n} ${n === 1 ? "try" : "tries"} left.`,
      expired: "This code has expired. Send a new one.",
      resend: "Send a new code",
      /** The code was accepted, but reading the account was refused for now (rate-limited). */
      accountNotLoaded: "Signed in, but your account didn't load. Try again.",
    },
    privacyBefore: PRIVACY.en.before,
    privacyLink: PRIVACY.en.link,
    signedInAs: "Signed in as",
    balance: "Balance",
    balanceDetail: (free: string, paid: string) => `${free} free (for editable parts), ${paid} bought`,
    buyCredits: "Buy credits",
    engine: ENGINE_LEGEND.en,
    engines: {
      auto: [ENGINE_LABELS.en.auto, "Picks the way that fits your description"],
      cad: [ENGINE_LABELS.en.cad, "Claude (Anthropic) builds it with the editor's shapes"],
      mesh: [ENGINE_LABELS.en.mesh, "Meshy makes a 3D mesh"],
    },
    prompt: "Describe what to make",
    count: (used: number, max: number) => `${used} / ${max}`,
    photo: "Photo or drawing",
    photoHint: "JPG, PNG or WebP. A photo or drawing of a part becomes an editable part, a figure or ornament a sculpted 3D model.",
    photoOnlyImages: PHOTO_ONLY_IMAGES.en,
    removePhoto: "Remove the photo",
    continue: "Continue",
    routing: "Reading your description…",
    routingPhoto: "Looking at your picture…",
    back: "Back",
    chooseRoute: "How should it be made?",
    confirmTitle: "Ready to start",
    suggested: "Suggested",
    cadTitle: "Build an editable part",
    cadProvider: "Claude (Anthropic) · editable CAD in your design",
    cadDrawingTitle: "Build an editable part from the picture",
    cadDrawingProvider: "Claude (Anthropic) · for parts: holes, ribs, threads, in sizes you can change",
    drawingPrompt: "Build the part in the picture, to every size written on it.",
    sizeLabel: "One size you know",
    sizeOptional: "optional",
    sizePlaceholder: "e.g. 80 mm long",
    sizeHint: "A photo doesn't show how big the part is. One measured size brings the others close too.",
    /** Before the measured size, in the request Claude gets. */
    sizeLead: "Measured on the real part",
    meshTitle: "Generate a sculpted shape",
    meshProvider: "Meshy · a preview first, then more detail if you want",
    meshPrices: (preview: string, total: string) => `${preview} for the preview, ${total} with detail`,
    photoTitle: "Make a 3D model of the photo",
    photoProvider: "Meshy · for figures and ornaments: a sculpted shape",
    unavailable: "Not available right now",
    meshPromptTooLong: (max: number) => `For a sculpted shape the description must be at most ${max} characters.`,
    meshPaidOnly: "Meshy is paid from bought credits only.",
    notEnough: "Not enough credits",
    confirm: {
      cad: "Build",
      mesh: "Make a preview",
      photo: "Make it 3D",
    },
    stop: "Stop",
    stopping: "Stopping after this step…",
    undoNote: "Every step can be undone with Ctrl+Z.",
    steps: "Steps",
    picture: "The last picture Claude took of the design",
    used: (price: string) => `Used ${price}.`,
    noneUsed: "No credits used.",
    stoppedUsed: (price: string) => `Stopped. ${price} used.`,
    stoppedNone: "Stopped. No credits used.",
    charged: "Credits were used.",
    stoppedCharged: "Stopped. Credits were used.",
    activeBuild: "A build is already running.",
    stopActive: "Stop it",
    stoppingActive: "Stopping the running build…",
    failedBuild: "The build ended before it was finished.",
    checkPrint: "Check for printing",
    checking: "Checking…",
    orderPrint: "Order a print",
    newRequest: "New request",
    tryAgain: "Try again",
    pollLost: "The connection was lost while Meshy was making the model. It is paid for and still being made: Try again picks it up, without paying again. It will also appear in AI Studio on 3dnaklik.si.",
    reload: "Reload the page",
    queued: "Waiting for Meshy…",
    /** Read once; the percent after it is for the eye, and the progress bar carries it (named by makingBar). */
    making: "Meshy is making the model…",
    makingBar: "Meshy is making the model",
    importing: "Adding it to your design…",
    previewReady: "The preview is in your design. Keep it, or let Meshy add detail.",
    refine: "Add detail",
    refineNote: "Meshy refines the shape. The coloured version stays in AI Studio on 3dnaklik.si: the editor imports the shape only.",
    useThis: "Use this one",
    meshDone: "The model is in your design.",
    meshFailed: (reason: string) => `Meshy could not make the model (${reason}).`,
    refunded: "The credits were returned.",
    importFailed: (reason: string) => `The model is ready, but it could not be added to your design: ${reason}`,
    openQuote: "Open the quote",
    tabBlocked: "The browser did not open a new tab.",
    photoAlt: "The chosen photo",
    thinking: (s: number) => `Thinking · ${s} s`,
    earlier: (n: number) => `+ ${n} earlier ${n === 1 ? "step" : "steps"}`,
    badgeOk: "Ready to print · no problems found",
    badgeIssues: (n: number) => `${n} ${n === 1 ? "thing" : "things"} to check`,
    usedLeft: (used: string, left: number) => `Used ${used} · ${left} left`,
    downloadStl: "Download STL",
    followUp: "Ask for a change, e.g. make the walls 3 mm",
    runLine: (prompt: string, n: number, used: string) => `${prompt} · ${n} ${n === 1 ? "step" : "steps"} · ${used}`,
  },
  sl: {
    title: aiPanelName("sl"),
    close: "Zapri gradnjo z AI",
    collapse: "Skrči",
    expand: "Odpri Gradnjo z AI",
    expandBuilding: "Odpri Gradnjo z AI · Gradim…",
    tabIdle: "AI",
    tabBuilding: "AI · Gradim…",
    composerPlaceholderFirst: "Kaj želiš narediti?",
    send: "Zgradi",
    connecting: "Povezovanje s 3DnaKlik …",
    pitch: [
      "Opiši del in glej, kako nastaja kot urejljiv CAD, ki ga lahko spreminjaš.",
      "Iz fotografije ali risbe dela naredi urejljiv del, iz fotografije figurice pa 3D model.",
      "Naroči tisk rezultata.",
    ],
    signUpBonus: "Ob registraciji dobiš 15 brezplačnih kreditov.",
    signIn: {
      intro: "Za gradnjo se prijavi. Nov račun dobi 15 brezplačnih kreditov.",
      google: "Nadaljuj z Googlom",
      apple: "Nadaljuj z Applom",
      orEmail: "ali z e-pošto",
      emailLabel: "E-pošta",
      emailPlaceholder: "ti@primer.si",
      sendCode: "Pošlji mi kodo",
      sent: (email: string) => `Na ${email} smo poslali 6-mestno kodo.`,
      codeLabel: "6-mestna koda",
      linkHint: "V sporočilu je tudi povezava, če raje klikneš.",
      otherEmail: "Uporabi drug e-naslov",
      popupWaiting: "Prijavo dokončaj v oknu, ki se je odprlo.",
      useEmail: "Raje uporabi e-pošto",
      kept: "Tvoja zahteva ostane. Po prijavi ceno potrdiš z enim klikom.",
      timeout: "Prijava še ni uspela. Poskusi znova.",
      wrongCode: (n: number) => `Koda ni prava. Še ${n} ${slPlural(n, ["poskus", "poskusa", "poskusi", "poskusov"])}.`,
      expired: "Koda je potekla. Pošlji novo.",
      resend: "Pošlji novo kodo",
      accountNotLoaded: "Prijava je uspela, a računa ni bilo mogoče naložiti. Poskusi znova.",
    },
    privacyBefore: PRIVACY.sl.before,
    privacyLink: PRIVACY.sl.link,
    signedInAs: "Tvoj račun:",
    balance: "Stanje",
    balanceDetail: (free: string, paid: string) => `brezplačni: ${free} (za urejljive dele), kupljeni: ${paid}`,
    buyCredits: "Kupi kredite",
    engine: ENGINE_LEGEND.sl,
    engines: {
      auto: [ENGINE_LABELS.sl.auto, "Izbere pot, ki ustreza tvojemu opisu"],
      cad: [ENGINE_LABELS.sl.cad, "Claude (Anthropic) ga zgradi iz oblik urejevalnika"],
      mesh: [ENGINE_LABELS.sl.mesh, "Meshy naredi 3D mrežo"],
    },
    prompt: "Opiši, kaj naj nastane",
    count: (used: number, max: number) => `${used} / ${max}`,
    photo: "Fotografija ali risba",
    photoHint: "JPG, PNG ali WebP. Fotografija ali risba dela postane urejljiv del, figurica ali okras pa oblikovan 3D model.",
    photoOnlyImages: PHOTO_ONLY_IMAGES.sl,
    removePhoto: "Odstrani fotografijo",
    continue: "Naprej",
    routing: "Berem tvoj opis …",
    routingPhoto: "Gledam tvojo sliko …",
    back: "Nazaj",
    chooseRoute: "Kako naj nastane?",
    confirmTitle: "Pripravljeno za začetek",
    suggested: "Predlagano",
    cadTitle: "Zgradi urejljiv del",
    cadProvider: "Claude (Anthropic) · urejljiv CAD v tvoji zasnovi",
    cadDrawingTitle: "Zgradi urejljiv del po sliki",
    cadDrawingProvider: "Claude (Anthropic) · za dele: luknje, rebra, navoji, v merah, ki jih lahko spreminjaš",
    drawingPrompt: "Zgradi del s slike, z vsemi merami, ki so napisane na njej.",
    sizeLabel: "Ena mera, ki jo poznaš",
    sizeOptional: "neobvezno",
    sizePlaceholder: "npr. dolžina 80 mm",
    sizeHint: "Fotografija ne pokaže, kako velik je del. Z eno izmerjeno mero bodo tudi druge bliže pravim.",
    sizeLead: "Izmerjeno na pravem delu",
    meshTitle: "Ustvari oblikovan model",
    meshProvider: "Meshy · najprej predogled, nato po želji več podrobnosti",
    meshPrices: (preview: string, total: string) => `predogled: ${preview}, s podrobnostmi: ${total}`,
    photoTitle: "Naredi 3D model fotografije",
    photoProvider: "Meshy · za figurice in okraske: oblikovan model",
    unavailable: "Trenutno ni na voljo",
    meshPromptTooLong: (max: number) => `Za oblikovan model je opis lahko dolg največ ${max} znakov.`,
    meshPaidOnly: "Meshy se plača samo s kupljenimi krediti.",
    notEnough: "Premalo kreditov",
    confirm: {
      cad: "Zgradi",
      mesh: "Naredi predogled",
      photo: "Naredi 3D",
    },
    stop: "Ustavi",
    stopping: "Ustavljam po tem koraku …",
    undoNote: "Vsak korak lahko razveljaviš s Ctrl+Z.",
    steps: "Koraki",
    picture: "Zadnji Claudov posnetek zasnove",
    used: (price: string) => `Porabljeno: ${price}.`,
    noneUsed: "Krediti niso bili porabljeni.",
    stoppedUsed: (price: string) => `Ustavljeno. Porabljeno: ${price}.`,
    stoppedNone: "Ustavljeno. Krediti niso bili porabljeni.",
    charged: "Krediti so bili porabljeni.",
    stoppedCharged: "Ustavljeno. Krediti so bili porabljeni.",
    activeBuild: "Gradnja že poteka.",
    stopActive: "Ustavi jo",
    stoppingActive: "Ustavljam gradnjo, ki poteka …",
    failedBuild: "Gradnja se je končala, preden je bila dokončana.",
    checkPrint: "Preveri za tisk",
    checking: "Preverjam …",
    orderPrint: "Naroči tisk",
    newRequest: "Nova zahteva",
    tryAgain: "Poskusi znova",
    pollLost: "Povezava se je prekinila, medtem ko je Meshy izdeloval model. Model je plačan in se še izdeluje: s Poskusi znova ga prevzameš brez ponovnega plačila. Prikazal se bo tudi v AI Studiu na 3dnaklik.si.",
    reload: "Znova naloži stran",
    queued: "Čakam na Meshy …",
    making: "Meshy dela model …",
    makingBar: "Meshy dela model",
    importing: "Dodajam ga v tvojo zasnovo …",
    previewReady: "Predogled je v tvoji zasnovi. Obdrži ga ali naj Meshy doda podrobnosti.",
    refine: "Dodaj podrobnosti",
    refineNote: "Meshy izboljša obliko. Barvna različica ostane v AI Studiu na 3dnaklik.si: urejevalnik uvozi samo obliko.",
    useThis: "Uporabi tega",
    meshDone: "Model je v tvoji zasnovi.",
    meshFailed: (reason: string) => `Meshy modela ni mogel narediti (${reason}).`,
    refunded: "Krediti so bili vrnjeni.",
    importFailed: (reason: string) => `Model je pripravljen, a ga ni bilo mogoče dodati v zasnovo: ${reason}`,
    openQuote: "Odpri ponudbo",
    tabBlocked: "Brskalnik ni odprl novega zavihka.",
    photoAlt: "Izbrana fotografija",
    thinking: (s: number) => `Razmišljam · ${s} s`,
    earlier: (n: number) => `+ še ${n} ${slPlural(n, ["prejšnji korak", "prejšnja koraka", "prejšnji koraki", "prejšnjih korakov"])}`,
    badgeOk: "Pripravljeno za tisk · brez težav",
    badgeIssues: (n: number) => `Za preverbo: ${n}`,
    usedLeft: (used: string, left: number) => `Porabljeno: ${used} · na voljo še ${left}`,
    downloadStl: "Prenesi STL",
    followUp: "Zahtevaj spremembo, npr. stene naj bodo debele 3 mm",
    runLine: (prompt: string, n: number, used: string) => `${prompt} · ${n} ${slPlural(n, ["korak", "koraka", "koraki", "korakov"])} · ${used}`,
  },
} as const;

export type AiText = (typeof TEXT)["en"] | (typeof TEXT)["sl"];

export function aiText(lang: AiLang): AiText {
  return TEXT[lang];
}

/* ---------- errors ---------- */

/** What the panel offers after an error: buy credits, try again, reload the page, sign in again, or nothing. */
export type ErrorAction = "buy" | "retry" | "reload" | "signIn" | "none";

/** Exported for the tests (the two languages say the same, informally in Slovenian). */
export const ERRORS: Record<AiLang, Record<string, [string, ErrorAction]>> = {
  en: {
    insufficient_credits: ["You don't have enough credits for this.", "buy"],
    build_active: ["A build is already running. Wait until it has finished, then try again.", "retry"],
    rate_limited: ["Too many requests at once. Try again later.", "none"],
    daily_limit: ["Today's limit for AI builds is reached. Try again later.", "none"],
    editor_ai_off: ["AI building is paused right now.", "none"],
    toolset_unavailable: ["The editor is out of date for AI building. Reload the page to update the editor.", "reload"],
    network: ["3DnaKlik could not be reached. Check your connection.", "retry"],
    unauthorized: ["You are signed out. Sign in again.", "signIn"],
    too_many_active: ["Two models are already being made. Try again when one has finished.", "none"],
    meshy_error: ["Meshy is not answering right now. Try again later.", "none"],
    meshy_paused: ["Meshy is paused right now. Editable parts still work.", "none"],
    bad_input: ["The description was not accepted. Make it 3 to 400 characters long.", "none"],
    invalid_request: ["The request was not accepted. Check the description and try again.", "none"],
    image_too_large: ["The photo is too large. Choose a smaller one.", "none"],
    photo_unreadable: ["The picture could not be read. Choose a JPG or PNG.", "none"],
    not_a_photo: ["The photo does not show an object that can be made 3D. Try another photo.", "none"],
    stale_seq: ["The build lost its place and was ended. Start a new request.", "none"],
    build_finished: ["The build had already ended. Start a new request.", "none"],
    turn_in_progress: ["The server is still working on the last step. Start a new request in a few minutes.", "none"],
    not_found: ["The request could not be found any more. Start a new request.", "none"],
    download_url_missing: ["The model could not be downloaded.", "retry"],
    // The sign-in view's own: rate_limited from auth/email reads as code_rate_limited there (components/ForkAiSignIn.tsx).
    code_rate_limited: ["Too many codes asked for. Try again in 15 minutes.", "none"],
    invalid_email: ["Check the email address.", "none"],
  },
  sl: {
    insufficient_credits: ["Za to nimaš dovolj kreditov.", "buy"],
    build_active: ["Gradnja že poteka. Počakaj, da se konča, nato poskusi znova.", "retry"],
    rate_limited: ["Preveč zahtev naenkrat. Poskusi znova pozneje.", "none"],
    daily_limit: ["Današnja omejitev gradenj z AI je dosežena. Poskusi znova pozneje.", "none"],
    editor_ai_off: ["Gradnja z AI je trenutno ustavljena.", "none"],
    toolset_unavailable: ["Urejevalnik za gradnjo z AI ni posodobljen. Znova naloži stran, da ga posodobiš.", "reload"],
    network: ["3DnaKlik ni dosegljiv. Preveri povezavo.", "retry"],
    unauthorized: ["Prijava je potekla. Prijavi se znova.", "signIn"],
    too_many_active: ["Dva modela že nastajata. Poskusi znova, ko bo eden končan.", "none"],
    meshy_error: ["Meshy se trenutno ne odziva. Poskusi znova pozneje.", "none"],
    meshy_paused: ["Meshy je trenutno ustavljen. Urejljivi deli še delujejo.", "none"],
    bad_input: ["Opis ni bil sprejet. Naj bo dolg od 3 do 400 znakov.", "none"],
    invalid_request: ["Zahteva ni bila sprejeta. Preveri opis in poskusi znova.", "none"],
    image_too_large: ["Fotografija je prevelika. Izberi manjšo.", "none"],
    photo_unreadable: ["Slike ni bilo mogoče prebrati. Izberi JPG ali PNG.", "none"],
    not_a_photo: ["Na fotografiji ni predmeta, ki bi ga bilo mogoče narediti v 3D. Poskusi z drugo.", "none"],
    stale_seq: ["Gradnja je izgubila svoje mesto in je bila končana. Začni novo zahtevo.", "none"],
    build_finished: ["Gradnja se je že končala. Začni novo zahtevo.", "none"],
    turn_in_progress: ["Strežnik še dela na zadnjem koraku. Novo zahtevo začni čez nekaj minut.", "none"],
    not_found: ["Zahteve ni več mogoče najti. Začni novo zahtevo.", "none"],
    download_url_missing: ["Modela ni bilo mogoče prenesti.", "retry"],
    code_rate_limited: ["Preveč zahtev za kodo. Poskusi znova čez 15 minut.", "none"],
    invalid_email: ["Preveri e-naslov.", "none"],
  },
};

export type ErrorInfo = { text: string; action: ErrorAction; known: boolean };

/** The sentence for a code without one of its own: the code is named, with Try again. */
export function genericError(code: string, lang: AiLang): ErrorInfo {
  return {
    text: lang === "sl" ? `To ni uspelo (${code}). Poskusi znova.` : `That did not work (${code}). Try again.`,
    action: "retry",
    known: false,
  };
}

/** A clear sentence for an error code and what to do next. An unknown code is named, with Try again. */
export function errorInfo(code: string, lang: AiLang): ErrorInfo {
  const known = ERRORS[lang][code];
  if (known) return { text: known[0], action: known[1], known: true };
  return genericError(code, lang);
}

/** Without a Retry-After, a rate-limited code check waits as long as a code lives. */
const SIGN_IN_WAIT_MS = 15 * 60 * 1000;

/**
 * A rate-limited code check in the sign-in view (rulings R19 and R20), with the wait from the answer's Retry-After (15
 * minutes without one): minutes under an hour, else hours, both rounded up, at least 1. The main site may lock typed
 * codes for an address for up to a day while the link in the same email still signs in, so the sentence points to it.
 * The builds keep rate_limited's own sentence. The Slovenian wait is in the accusative after "čez": minuto, minuti,
 * minute, minut; uro, uri, ure, ur.
 */
export function tooManyTries(retryAfterMs: number | undefined, lang: AiLang): string {
  const wait = typeof retryAfterMs === "number" && Number.isFinite(retryAfterMs) && retryAfterMs >= 0 ? retryAfterMs : SIGN_IN_WAIT_MS;
  const minutes = Math.max(1, Math.ceil(wait / 60_000));
  const inHours = minutes >= 60;
  const n = inHours ? Math.ceil(wait / 3_600_000) : minutes;
  if (lang === "sl") {
    const unit = inHours ? slPlural(n, ["uro", "uri", "ure", "ur"]) : slPlural(n, ["minuto", "minuti", "minute", "minut"]);
    return `Preveč poskusov. Poskusi znova čez ${n} ${unit} ali uporabi povezavo za prijavo v e-pošti.`;
  }
  const unit = inHours ? (n === 1 ? "hour" : "hours") : n === 1 ? "minute" : "minutes";
  return `Too many tries. Try again in ${n} ${unit}, or use the sign-in link in the email.`;
}

/* ---------- the steps of a build ---------- */

type StepCall = { name: string; input?: Record<string, unknown> };
type StepResult = { ok: boolean; content: string };

const KIND_NAMES: Record<AiLang, Record<string, string>> = {
  en: {
    archPart: "arch",
    gridfinity: "Gridfinity part",
    hirth: "Hirth joint",
    knurl: "knurled grip",
    patties: "pattern plate",
    port: "port opening",
    skadis: "Skådis hook",
  },
  sl: {
    box: "kvader", roundedBox: "zaobljen kvader", cube: "kocka", cylinder: "valj", slot: "utor", ellipse: "elipsa",
    polygon: "mnogokotnik", roof: "streha", sphere: "krogla", cone: "stožec", pyramid: "piramida", wedge: "klin",
    cove: "žleb", archPart: "lok", roundRoof: "zaobljena streha", halfSphere: "polkrogla", paraboloid: "paraboloid",
    curvedCone: "ukrivljen stožec", torus: "torus", loft: "prehod", vase: "vaza", tube: "cev", bentTube: "ukrivljena cev",
    star: "zvezda", heart: "srce", crescent: "polmesec", sector: "izsek", text: "besedilo", thread: "navoj",
    spring: "vzmet", gridfinity: "Gridfinity del", gear: "zobnik", hirth: "Hirthovo ozobje", pulley: "jermenica",
    patties: "vzorčna plošča", pictureFrame: "okvir za sliko", hinge: "tečaj", knurl: "narebričen ročaj",
    dovetail: "lastovičji rep", skadis: "Skådis kavelj", screwBoss: "nastavek za vijak", snapFit: "zaskočni spoj",
    latch: "zapah", rib: "rebro", counterbore: "stopničasta izvrtina", countersink: "ugrezna izvrtina",
    doubleCountersink: "dvojna ugrezna izvrtina", finishingWasher: "okrasna podložka", teardrop: "kapljica",
    port: "odprtina za priključek", ruler: "ravnilo", sketch: "skica",
  },
};

/** "roundedBox" -> "rounded box", "make_lid" -> "make lid". */
function words(name: string): string {
  return name.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().trim();
}

function kindName(kind: unknown, lang: AiLang): string {
  const raw = typeof kind === "string" && kind ? kind : "box";
  return KIND_NAMES[lang][raw] ?? words(raw);
}

const number = (value: number, lang: AiLang) => {
  const rounded = Math.round(value * 100) / 100;
  return lang === "sl" ? String(rounded).replace(".", ",") : String(rounded);
};

function parse(content: string | undefined): Record<string, unknown> | null {
  if (!content) return null;
  try {
    const value: unknown = JSON.parse(content);
    return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value > 0;

/** "20 × 20 × 5 mm" from the call's size, filled in from the answer's object; "" when neither says. */
function sizeOf(input: Record<string, unknown>, answer: Record<string, unknown> | null, lang: AiLang): string {
  const object = (answer?.object ?? null) as { dimensions?: Record<string, unknown> } | null;
  const measured = object?.dimensions ?? {};
  const cube = isNumber(input.size) ? input.size : undefined;
  const pick = (key: "width" | "depth" | "height") => (isNumber(input[key]) ? input[key] : cube ?? (isNumber(measured[key]) ? measured[key] : undefined));
  const values = [pick("width"), pick("depth"), pick("height")];
  if (values.some((value) => value === undefined)) return "";
  return `${values.map((value) => number(value as number, lang)).join(" × ")} mm`;
}

const article = (noun: string) => (/^[aeiou]/i.test(noun) ? `an ${noun}` : `a ${noun}`);

/** The first sentence of a failure, at most 120 characters. */
function shortReason(content: string): string {
  const line = content.split("\n")[0].trim();
  const sentence = line.split(/(?<=\.)\s/)[0].replace(/\.$/, "");
  return sentence.length > 120 ? `${sentence.slice(0, 119)}…` : sentence || "unknown error";
}

/** Tools that only read the design. */
const READING = new Set([
  "read_scene", "list_objects", "shape_settings", "list_edges", "list_faces", "measurements", "measure_section",
  "measure_angle", "inspect_errors", "list_reference_points", "estimate_print",
]);

/** For a tool without a sentence of its own: [done, en verb / sl noun]. Exported for the tests. */
export const SIMPLE: Record<AiLang, Record<string, [string, string]>> = {
  en: {
    boolean_cut: ["Cut the holes", "cut the holes"],
    group_objects: ["Joined the parts", "join the parts"],
    check_print: ["Checked it for printing", "check it for printing"],
    capture_image: ["Took a picture", "take a picture"],
    delete_objects: ["Removed parts", "remove parts"],
    align_objects: ["Aligned the parts", "align the parts"],
    scale_objects: ["Resized the parts", "resize the parts"],
    ungroup_objects: ["Took the group apart", "take the group apart"],
    intersect_objects: ["Kept where the parts overlap", "intersect the parts"],
    hull_objects: ["Wrapped the parts in one hull", "wrap the parts in a hull"],
    lay_flat: ["Laid it flat", "lay it flat"],
    place_on_face: ["Placed it on a face", "place it on a face"],
    mate_faces: ["Put two faces together", "put the faces together"],
    paint: ["Painted it", "paint it"],
    text_block: ["Added text", "add text"],
    select_objects: ["Selected parts", "select parts"],
    split_objects: ["Split it", "split it"],
    check_layers: ["Checked the layers", "check the layers"],
    check_clearance: ["Checked the clearance", "check the clearance"],
    show_overhangs: ["Looked at the overhangs", "show the overhangs"],
    set_workplane: ["Set the workplane", "set the workplane"],
  },
  sl: {
    boolean_cut: ["Izrezane luknje", "izrez lukenj"],
    group_objects: ["Deli združeni", "združevanje delov"],
    check_print: ["Preverjeno za tisk", "preverjanje za tisk"],
    capture_image: ["Posneta slika", "slikanje"],
    delete_objects: ["Odstranjeni deli", "odstranjevanje delov"],
    align_objects: ["Deli poravnani", "poravnava delov"],
    scale_objects: ["Spremenjena velikost delov", "sprememba velikosti"],
    ungroup_objects: ["Skupina razdružena", "razdruževanje skupine"],
    intersect_objects: ["Ohranjeno prekrivanje delov", "presek delov"],
    hull_objects: ["Deli oviti v en ovoj", "ovoj delov"],
    lay_flat: ["Položeno na ploskev", "polaganje na ploskev"],
    place_on_face: ["Postavljeno na ploskev", "postavljanje na ploskev"],
    mate_faces: ["Ploskvi stakneni", "stikanje ploskev"],
    paint: ["Pobarvano", "barvanje"],
    text_block: ["Dodano besedilo", "dodajanje besedila"],
    select_objects: ["Izbrani deli", "izbira delov"],
    split_objects: ["Razrezano", "rezanje"],
    check_layers: ["Preverjene plasti", "preverjanje plasti"],
    check_clearance: ["Preverjena zračnost", "preverjanje zračnosti"],
    show_overhangs: ["Pregledani previsi", "pregled previsov"],
    set_workplane: ["Nastavljena delovna ravnina", "nastavljanje delovne ravnine"],
  },
};

/** [the sentence when it worked, the en verb / sl noun phrase for "Couldn't ..."]. */
function phrase(call: StepCall, answer: Record<string, unknown> | null, lang: AiLang): [string, string] {
  const input = call.input ?? {};
  const sl = lang === "sl";
  switch (call.name) {
    case "create_shape": {
      const kind = kindName(input.kind, lang);
      const size = sizeOf(input, answer, lang);
      const object = answer?.object as { hole?: unknown } | undefined;
      const hole = input.hole === true || (input.hole === undefined && object?.hole === true);
      const tail = size ? ` ${size}` : "";
      if (sl) return [hole ? `Dodana luknja: ${kind}${tail}` : `Dodano: ${kind}${tail}`, `dodajanje (${kind})`];
      return [hole ? `Added ${article(`${kind} hole`)}${tail}` : `Added ${article(kind)}${tail}`, `add ${article(kind)}`];
    }
    case "update_object":
    case "move_object": {
      const object = answer?.object as { name?: unknown; kind?: unknown } | undefined;
      const named = typeof object?.name === "string" && object.name ? object.name : typeof input.name === "string" && input.name ? input.name : "";
      const label = named || (object?.kind ? kindName(object.kind, lang) : sl ? "predmet" : "an object");
      if (call.name === "move_object") return sl ? [`Premaknjeno: ${label}`, `premik (${label})`] : [`Moved ${label}`, `move ${label}`];
      return sl ? [`Spremenjeno: ${label}`, `sprememba (${label})`] : [`Changed ${label}`, `change ${label}`];
    }
    case "apply_edge_treatment": {
      const fillet = input.kind === "fillet";
      // Edges come as ids or by name ("vertical", "top", "bottom", "all"); the editor's answer counts the ones it took.
      const named = typeof input.edgeIds === "string" ? input.edgeIds : "";
      const all = input.allEdges === true || named === "all";
      const taken = answer?.selectedEdgeIds;
      const count = Array.isArray(taken) ? taken.length : Array.isArray(input.edgeIds) ? input.edgeIds.length : null;
      const side = ({ vertical: ["upright", "pokončni"], top: ["top", "zgornji"], bottom: ["bottom", "spodnji"] } as Record<string, [string, string]>)[named];
      if (sl) {
        const what = all ? "vsi robovi" : count !== null ? `robovi: ${count}` : side ? `${side[1]} robovi` : "robovi";
        return fillet ? [`Zaobljeni ${what}`, "zaobljanje robov"] : [`Posneti ${what}`, "posnemanje robov"];
      }
      const edges = all ? "all edges" : count !== null ? `${count} ${count === 1 ? "edge" : "edges"}` : side ? `the ${side[0]} edges` : "the edges";
      return fillet ? [`Rounded ${edges}`, "round the edges"] : [`Chamfered ${edges}`, "chamfer the edges"];
    }
    case "hollow_object": {
      const wall = isNumber(input.thickness) ? number(input.thickness, lang) : "";
      if (sl) return [wall ? `Izvotljeno, stena ${wall} mm` : "Izvotljeno", "votljenje"];
      return [wall ? `Hollowed it to a ${wall} mm wall` : "Hollowed it", "hollow it"];
    }
    case "array_objects": {
      const columns = isNumber(input.count) ? Math.round(input.count) : 0;
      const rows = input.mode === "grid" && isNumber(input.rows) ? Math.round(input.rows) : 1;
      const times = columns * rows;
      if (sl) return [times ? `Ponovljeno ${times}-krat` : "Ponovljeno", "ponavljanje"];
      return [times ? `Repeated it ${times} times` : "Repeated it", "repeat it"];
    }
    default: {
      if (READING.has(call.name)) return sl ? ["Pregledana zasnova", "pregled zasnove"] : ["Looked at the design", "look at the design"];
      const simple = SIMPLE[lang][call.name];
      if (simple) return simple;
      const readable = words(call.name);
      return sl ? [`Korak: ${readable}`, readable] : [readable.charAt(0).toUpperCase() + readable.slice(1), readable];
    }
  }
}

/**
 * One plain sentence for a tool step: what it did ("Added a cylinder 20 × 20 × 5 mm", "Rounded 4 edges"), or for a
 * failed one "Couldn't <verb>: <short reason>". Without a result (the step still runs) it reads as if done.
 */
export function describeStep(call: StepCall, result: StepResult | undefined, lang: AiLang): string {
  const answer = result?.ok ? parse(result.content) : null;
  const [done, verb] = phrase(call, answer, lang);
  if (result && !result.ok) {
    const reason = shortReason(result.content);
    return lang === "sl" ? `Ni uspelo – ${verb}: ${reason}` : `Couldn't ${verb}: ${reason}`;
  }
  return done;
}

/* ---------- the print check ---------- */

type PrintCheckAnswer = {
  scope?: string;
  warnings?: number;
  minimumWallMm?: number;
  thinWalls?: { places?: { thinnestMm?: number }[]; thinnestMm?: number | null };
  floating?: unknown[];
  smallContact?: unknown[];
  overhangs?: { angle?: number; areaMm2?: number };
  openMeshes?: unknown[];
};

/** What the editor's check_print answer found, one plain line per kind of problem; none when it found nothing. */
export function printCheckFindings(answer: unknown, lang: AiLang): string[] {
  const check = (answer && typeof answer === "object" ? answer : {}) as PrintCheckAnswer;
  const sl = lang === "sl";
  const lines: string[] = [];
  const thin = check.thinWalls?.thinnestMm ?? check.thinWalls?.places?.[0]?.thinnestMm;
  if (check.thinWalls?.places?.length) {
    const min = isNumber(check.minimumWallMm) ? number(check.minimumWallMm, lang) : "";
    const at = isNumber(thin) ? number(thin, lang) : "";
    lines.push(sl
      ? `Tanke stene${at ? `: najtanjša ima ${at} mm` : ""}${min ? ` (zanesljivo se natisne od ${min} mm)` : ""}.`
      : `Thin walls${at ? `: the thinnest is ${at} mm` : ""}${min ? ` (${min} mm prints reliably)` : ""}.`);
  }
  const floating = check.floating?.length ?? 0;
  if (floating) lines.push(sl ? `Deli, ki lebdijo nad ploščo: ${floating}.` : `${floating} ${floating === 1 ? "part floats" : "parts float"} above the plate.`);
  const small = check.smallContact?.length ?? 0;
  if (small) lines.push(sl ? `Deli z majhnim stikom s ploščo: ${small}.` : `${small} ${small === 1 ? "part has" : "parts have"} little contact with the plate.`);
  const area = check.overhangs?.areaMm2 ?? 0;
  if (area > 0) {
    const angle = check.overhangs?.angle ?? 45;
    lines.push(sl
      ? `Previsi, strmejši od ${angle}°: ${number(area, lang)} mm² (morda bodo potrebne podpore).`
      : `Overhangs steeper than ${angle}°: ${number(area, lang)} mm² (they may need supports).`);
  }
  const open = check.openMeshes?.length ?? 0;
  if (open) lines.push(sl ? `Odprte mreže: ${open}.` : `${open} ${open === 1 ? "body has" : "bodies have"} an open mesh.`);
  return lines;
}

/** The editor's check_print answer in plain lines: what was checked when not all, then what to look at, or that nothing was found. */
export function printCheckLines(answer: unknown, lang: AiLang): string[] {
  const sl = lang === "sl";
  const selection = Boolean(answer && typeof answer === "object" && (answer as PrintCheckAnswer).scope === "selection");
  const found = printCheckFindings(answer, lang);
  return [
    ...(selection ? [sl ? "Preverjeni so samo izbrani predmeti." : "Only the selected objects were checked."] : []),
    ...(found.length ? found : [sl ? "Ni najdenih težav za tisk." : "No printing problems found."]),
  ];
}
