import type { Language } from "@/lib/languages";
import { MESSAGES_EN, type MessageKey } from "@/lib/messages.en";

/**
 * 3DnaKlik fork: the product's name in the interface, without touching the message catalogues.
 *
 * translate() passes every sentence through brandText(). English and Slovenian get exact rewrites per key, written
 * as [upstream fragment, our wording] pairs, so a sentence upstream rewords elsewhere keeps our part, and a fragment
 * upstream drops shows up in tests/unit/forkBrandName.test.ts instead of silently reading "layerling". Every other
 * language, and any sentence upstream adds later, goes through a regex that renames the program but leaves web
 * addresses, the MCP tool names and other identifiers alone. Sentences about upstream itself (its donations, its
 * videos, its installers, a community tool named after it) keep the name, as renamed they would be false.
 */

export const BRAND_NAME: Readonly<Record<"en" | "sl", string>> = {
  en: "3DnaKlik 3D Editor",
  sl: "3DnaKlik 3D urejevalnik",
};
export const BRAND_SHORT_NAME = "3DnaKlik";

type Rewrite = readonly (readonly [upstream: string, ours: string])[];

/** English: the full name in titles, "the editor" where a sentence goes on about what the program does. */
const EN: Partial<Record<MessageKey, Rewrite>> = {
  "brand.home": [["layerling home", "3DnaKlik 3D Editor home"]],
  "brand.tagline": [["Easy 3D CAD for 3D printing", "Free 3D CAD for 3D printing — order the print in one click"]],
  "footer.trademark": [["layerling is an independent project", "The 3DnaKlik 3D Editor is an independent project"]],
  "newVersion.title": [["A new version of layerling", "A new version of the 3DnaKlik 3D Editor"]],
  "offlineReady.title": [["layerling now also works offline", "The 3DnaKlik 3D Editor now also works offline"]],
  "dashboard.updateBannerText": [["A newer version of layerling", "A newer version of the 3DnaKlik 3D Editor"]],
  "tabs.newerVersion": [["already runs layerling {version}", "already runs the 3DnaKlik 3D Editor {version}"]],
  "tabs.alreadyOpen": [["layerling is already open", "The 3DnaKlik 3D Editor is already open"]],
  "storageNotice.chooseFolder": [["and layerling backs up", "and the editor backs up"]],
  "yourBackup.body": [["layerling makes it easy", "The editor makes it easy"]],
  "backups.intro": [["layerling keeps the file", "the editor keeps the file"]],
  "backups.folderAllowed": [["layerling may write", "The editor may write"]],
  "backups.folderNeedsPermission": [["before layerling may write", "before the editor may write"]],
  "welcome.teaserTitle": [["Welcome to layerling", "Welcome to the 3DnaKlik 3D Editor"]],
  "welcome.lead": [
    ["layerling is CAD for 3D printing", "The 3DnaKlik 3D Editor is CAD for 3D printing"],
    ["stays on this computer (or, if you host it yourself, on your own server).", "stays on this computer until you choose to send it for printing."],
  ],
  "welcome.switchImport": [
    [
      "not part of layerling, not tested by us and for which we take no responsibility, converts them into layerling files.",
      "not part of this editor, not tested by us and for which we take no responsibility, converts them into layerling files (.lyl), which this editor opens.",
    ],
  ],
  "welcome.groupAiBody": [
    [
      "That needs a copy you run yourself (npm run dev, or the Docker image); on layerling.com the AI connection is off.",
      "That needs a copy of layerling you run yourself (npm run dev, or the Docker image); here the AI connection is off.",
    ],
  ],
  "welcome.allFeatures": [["Everything layerling can do", "Everything the editor can do"]],
  "welcome.localBody": [
    ["Installed as an app, layerling starts", "Installed as an app, the editor starts"],
    [
      "If you would rather host it yourself so nothing leaves the house:",
      "If you would rather host it yourself so nothing leaves the house, take layerling, the open-source editor this one is built on:",
    ],
  ],
  "welcome.videosTitle": [["Videos about layerling", "Videos about layerling, the editor this one is built on"]],
  "welcome.help": [["for a report in the forum or on GitHub.", "for a bug report on GitHub."]],
  "installHint.title": [["Install layerling as an app", "Install the 3DnaKlik 3D Editor as an app"]],
  "installHint.body": [
    ["As an app, layerling starts faster", "As an app, the editor starts faster"],
    ["and layerling still tells you", "and the editor still tells you"],
  ],
  "installHint.firefox": [["– layerling still starts offline", "– the editor still starts offline"]],
  "shared.emptyHint": [["Save a layerling design (.lyl)", "Save a design (.lyl)"]],
  "cable.help": [["Layerling finds the way", "The editor finds the way"]],
  "edge.errorOldRevolve": [["by an older layerling", "by an older version of the editor"]],
  "punch.axisHint": [["layerling starts with", "The editor starts with"]],
  "deleteFace.errorMesh": [["layerling keeps it as a mesh", "the editor keeps it as a mesh"]],
  "guide.files.project": [
    ["LYL is layerling's own design format", "LYL is the editor's own design format"],
    ["opens it in layerling.", "opens it in the editor."],
  ],
  "status.clipboardEmpty": [["layerling clipboard is empty", "The editor's clipboard is empty"]],
  "status.lylUnavailable": [["Opening layerling design files (.lyl)", "Opening design files (.lyl)"]],
  "status.sketchJunctions": [["and layerling can't tell", "and the editor can't tell"]],
  "status.largeMeshes": [["layerling is made first of all", "The editor is made first of all"]],
  "status.importObjVertexColors": [["layerling cannot show that", "The editor cannot show that"]],
  "status.importZipEmpty": [["no file layerling can import", "no file the editor can import"]],
  "status.stepImportPatience": [["layerling stops it", "the editor stops it"]],
  "status.savedProject": [["Saved editable layerling design (.lyl)", "Saved editable design (.lyl)"]],
  "status.savedSelectedProject": [["saved as a layerling design (.lyl", "saved as a design file (.lyl"]],
  "status.saveProjectFailed": [["Could not save layerling design", "Could not save the design file"]],
  "status.cutLeftOpen": [["so layerling could not close it", "so the editor could not close it"]],
  "status.holeClosedOne": [["layerling closed 1", "The editor closed 1"]],
  "status.holesClosedMany": [["layerling closed {count}", "The editor closed {count}"]],
  "status.holesTooLarge": [["and layerling cannot close", "and the editor cannot close"]],
  "textBlock.linesPlaceholder": [["LAYERLING", "3DNAKLIK"]],
  "font.systemNeedsHttps": [["over https as on layerling.com.", "over https."]],
  "font.error.font-woff2": [["layerling cannot read WOFF2", "The editor cannot read WOFF2"]],
  "font.error.font-no-letters": [["letters layerling can draw", "letters the editor can draw"]],
  "gridfinity.binHint": [["layerling makes parts that fit it", "this editor makes parts that fit it"]],
  "gridfinity.baseplateHint": [["layerling makes parts that fit it", "this editor makes parts that fit it"]],
  "export.saveProject": [["Save layerling design", "Save editable design"]],
  // Not framed here: the file goes to the print service's site (sendBridge.ts), not to an app around the editor.
  "export.sendToHostHint": [[", the app this editor is shown in, instead of downloading it.", ": the instant quote opens with this model and shows the price of the print."]],
  "export.lyl.description": [["layerling's own design format", "The editor's own design format"]],
  "import.openProject": [["Open layerling design", "Open LYL design"]],
  "import.openProjectHint": [["Restore a layerling design (.lyl", "Restore a design file (.lyl"]],
  "import.insertProjectHint": [["bodies of a layerling design (.lyl)", "bodies of a design file (.lyl)"]],
  "import.svgSizeKeepHint": [["you open layerling", "you open the editor"]],
  "secondView.title": [["Layerling view", "3DnaKlik 3D Editor view"]],
  "workspace.simpleModeHint": [["links out of layerling", "links out of the editor"]],
  "workspace.mouseSchemeLayerling": [["layerling (default)", "Standard (default)"]],
  "workspace.importSettingsFailed": [["not a layerling settings file", "not a settings file of this editor"]],
  "workspace.usingDefaults": [["Using layerling defaults", "Using the editor's defaults"]],
  "edge.errorWorkerFailed": [["Usually layerling was just updated", "Usually the editor was just updated"]],
  "error.svgEntities": [["that layerling can't read safely", "that the editor can't read safely"]],
  "error.svgExternal": [["which layerling cannot open", "which the editor cannot open"]],
  "error.serverListAll": [["Update layerling on the server", "Update the editor on the server"]],
  "crash.title": [["layerling ran into an error", "The 3DnaKlik 3D Editor ran into an error"]],
  "crash.webgl.description": [["which layerling needs", "which the editor needs"]],
  "notice.storageBroken": [
    ["store anything for layerling", "store anything for the editor"],
    ["delete the site data of layerling.com", "delete the site data of tools.3dnaklik.si"],
    ["open layerling again", "open the editor again"],
  ],
  "error.newerDesign": [
    ["saved with layerling {saved}", "saved with version {saved} of the editor"],
    ["the installed app or your own server may need an update", "the installed app may need an update"],
  ],
  "notice.newerDesignOpened": [["saved with layerling {saved}", "saved with version {saved} of the editor"]],
  "notice.backupNoDesigns": [["contains no layerling design", "contains no design of this editor"]],
  "newerDesign.title": [["from a newer layerling", "from a newer version of the editor"]],
  "newerDesign.body": [["You have layerling {current}.", "You have version {current} of the editor."]],
  "lazyPanel.failed": [["This part of layerling", "This part of the editor"]],
  "import.fromTinkercadHint": [["not part of layerling:", "not part of this editor:"]],
  "workspace.spaceMouse3dxHint": [
    ["can run layerling's commands", "can run the editor's commands"],
    ["under Layerling.", "under 3DnaKlik."],
  ],
  "workspace.spaceMouse3dxConnected": [["under Layerling.", "under 3DnaKlik."]],
  "crash.backupUnanswered": [["close other layerling tabs", "close the editor's other tabs"]],
  "mold.autoPartingHint": [["Layerling looks for", "The editor looks for"]],
  "mold.directionHint": [["Layerling rates", "The editor rates"]],
};

/**
 * Slovenian: the full name in titles; in running text "urejevalnik", which declines like any noun (urejevalnika,
 * urejevalniku), where the brand name would have to stand undeclined.
 */
const SL: Partial<Record<MessageKey, Rewrite>> = {
  "brand.home": [["Domov – layerling", "Domov – 3DnaKlik 3D urejevalnik"]],
  "brand.tagline": [["Preprost 3D CAD za 3D tisk", "Brezplačno 3D-modeliranje za 3D tisk — tisk naročiš z enim klikom"]],
  "footer.trademark": [["layerling je neodvisen projekt", "3DnaKlik 3D urejevalnik je neodvisen projekt"]],
  "newVersion.title": [["Nova različica layerlinga", "Nova različica 3DnaKlik 3D urejevalnika"]],
  "offlineReady.title": [["layerling zdaj deluje", "3DnaKlik 3D urejevalnik zdaj deluje"]],
  "dashboard.updateBannerText": [["različica programa layerling:", "različica 3DnaKlik 3D urejevalnika:"]],
  "tabs.newerVersion": [["že teče layerling {version}", "že teče 3DnaKlik 3D urejevalnik {version}"]],
  "tabs.alreadyOpen": [["layerling je že odprt", "3DnaKlik 3D urejevalnik je že odprt"]],
  "storageNotice.chooseFolder": [["in layerling vanjo", "in urejevalnik vanjo"]],
  "yourBackup.body": [["layerling to olajša", "Urejevalnik to olajša"]],
  "backups.intro": [["layerling obdrži", "urejevalnik obdrži"]],
  "backups.folderAllowed": [["layerling lahko znova piše", "Urejevalnik lahko znova piše"]],
  "backups.folderNeedsPermission": [["preden lahko layerling tja", "preden lahko urejevalnik tja"]],
  "welcome.teaserTitle": [["Dobrodošli v programu layerling", "Dobrodošli v 3DnaKlik 3D urejevalniku"]],
  "welcome.lead": [
    ["layerling je CAD za 3D tisk", "3DnaKlik 3D urejevalnik je CAD za 3D tisk"],
    ["ostane v tem računalniku (ali, če ga gostiš sam, na tvojem strežniku).", "ostane v tem računalniku, dokler modela sam ne pošlješ v tisk."],
  ],
  "welcome.switchImport": [
    [
      "ki ni del layerlinga, ga nismo preizkusili in zanj ne prevzemamo odgovornosti, jih pretvori v datoteke layerlinga.",
      "ki ni del tega urejevalnika, ga nismo preizkusili in zanj ne prevzemamo odgovornosti, jih pretvori v datoteke layerling (.lyl), ki jih ta urejevalnik odpre.",
    ],
  ],
  "welcome.groupAiBody": [
    [
      "Za to je potrebna kopija, ki jo poganjaš sam (npm run dev ali slika Docker); na layerling.com je povezava",
      "Za to je potrebna kopija programa layerling, ki jo poganjaš sam (npm run dev ali slika Docker); tukaj je povezava",
    ],
  ],
  "welcome.allFeatures": [["Vse, kar layerling zna", "Vse, kar zna urejevalnik"]],
  "welcome.localBody": [
    ["Nameščen kot aplikacija se layerling zažene", "Nameščen kot aplikacija se urejevalnik zažene"],
    [
      "Če ga raje gostiš sam, da nič ne zapusti hiše:",
      "Če ga raje gostiš sam, da nič ne zapusti hiše, uporabi layerling, odprtokodni urejevalnik, na katerem temelji ta:",
    ],
  ],
  "welcome.videosTitle": [["Videi o programu layerling", "Videi o programu layerling, na katerem temelji ta urejevalnik"]],
  "welcome.help": [["za prijavo na forumu ali na GitHubu.", "za prijavo napake na GitHubu."]],
  "installHint.title": [["Namestite layerling", "Namestite 3DnaKlik 3D urejevalnik"]],
  "installHint.body": [
    ["Kot aplikacija se layerling zažene", "Kot aplikacija se urejevalnik zažene"],
    ["layerling pa vam", "urejevalnik pa vam"],
  ],
  "installHint.firefox": [["– layerling se vseeno", "– urejevalnik se vseeno"]],
  "shared.emptyHint": [["Projekt layerling (.lyl)", "Projekt (.lyl)"]],
  "cable.help": [["Layerling sam najde pot", "Urejevalnik sam najde pot"]],
  "edge.errorOldRevolve": [["starejša različica Layerlinga", "starejša različica urejevalnika"]],
  "punch.axisHint": [["layerling začne", "Urejevalnik začne"]],
  "deleteFace.errorMesh": [["layerling ga hrani", "urejevalnik ga hrani"]],
  "guide.files.project": [
    ["LYL je Layerlingova lastna oblika projekta", "LYL je lastna oblika projekta tega urejevalnika"],
    ["odpre datoteko v layerlingu.", "odpre datoteko v urejevalniku."],
  ],
  "status.clipboardEmpty": [["Odložišče programa Layerling", "Odložišče urejevalnika"]],
  "status.lylUnavailable": [["Odpiranje projektov Layerling (.lyl)", "Odpiranje projektov (.lyl)"]],
  "status.sketchJunctions": [["in layerling ne ve", "in urejevalnik ne ve"]],
  "status.largeMeshes": [["layerling je narejen", "Urejevalnik je narejen"]],
  "status.importObjVertexColors": [["layerling tega ne more", "Urejevalnik tega ne more"]],
  "status.importZipEmpty": [["ki bi jo Layerling lahko", "ki bi jo urejevalnik lahko"]],
  "status.stepImportPatience": [["ga layerling ustavi", "ga urejevalnik ustavi"]],
  "status.savedProject": [["Urejljiv projekt Layerling (.lyl)", "Urejljiv projekt (.lyl)"]],
  "status.savedSelectedProject": [["kot načrt layerling (.lyl", "kot projekt (.lyl"]],
  "status.saveProjectFailed": [["Projekta Layerling ni", "Projekta ni"]],
  "status.cutLeftOpen": [["zato je layerling ni", "zato je urejevalnik ni"]],
  "status.holeClosedOne": [["layerling je najprej zaprl", "Urejevalnik je najprej zaprl"]],
  "status.holesClosedMany": [["layerling je najprej zaprl", "Urejevalnik je najprej zaprl"]],
  "status.holesTooLarge": [["in layerling njenih", "in urejevalnik njenih"]],
  "textBlock.linesPlaceholder": [["LAYERLING", "3DNAKLIK"]],
  "font.systemNeedsHttps": [["prek https kot na layerling.com.", "prek https."]],
  "font.error.font-woff2": [["layerling ne more brati", "Urejevalnik ne more brati"]],
  "font.error.font-no-letters": [["ki bi jih layerling lahko", "ki bi jih urejevalnik lahko"]],
  "gridfinity.binHint": [["; layerling po objavljenih", "; ta urejevalnik po objavljenih"]],
  "gridfinity.baseplateHint": [["; layerling po objavljenih", "; ta urejevalnik po objavljenih"]],
  "export.saveProject": [["Shrani projekt Layerling", "Shrani urejljiv projekt"]],
  "export.sendToHostHint": [
    ["Datoteko preda programu {name}, v katerem je prikazan ta urejevalnik, namesto da bi jo prenesli.", "Model odpre v takojšnji ponudbi {name}, kjer vidite ceno tiska."],
  ],
  "export.lyl.description": [["Lastni format projektov Layerling", "Lastni format projektov urejevalnika"]],
  "import.openProject": [["Odpri projekt Layerling", "Odpri projekt LYL"]],
  "import.openProjectHint": [["Obnovi projekt Layerling (.lyl", "Obnovi projekt (.lyl"]],
  "import.insertProjectHint": [["projekta Layerling (.lyl)", "projekta (.lyl)"]],
  "import.svgSizeKeepHint": [["odpreš layerling", "odpreš urejevalnik"]],
  "secondView.title": [["Pogled Layerling", "Pogled – 3DnaKlik 3D urejevalnik"]],
  "workspace.simpleModeHint": [["ven iz layerlinga", "ven iz urejevalnika"]],
  "workspace.mouseSchemeLayerling": [["layerling (privzeto)", "Standardno (privzeto)"]],
  "workspace.importSettingsFailed": [["z nastavitvami layerlinga", "z nastavitvami urejevalnika"]],
  "workspace.usingDefaults": [["Privzete nastavitve programa Layerling", "Privzete nastavitve urejevalnika"]],
  "edge.errorWorkerFailed": [["je bil layerling pravkar", "je bil urejevalnik pravkar"]],
  "error.svgEntities": [["ki je layerling ne more", "ki je urejevalnik ne more"]],
  "error.svgExternal": [["ki je layerling ne more", "ki je urejevalnik ne more"]],
  "error.serverListAll": [["Posodobite layerling", "Posodobite urejevalnik"]],
  "crash.title": [["Layerling je naletel", "3DnaKlik 3D urejevalnik je naletel"]],
  "crash.webgl.description": [["ki ga layerling potrebuje", "ki ga urejevalnik potrebuje"]],
  "notice.storageBroken": [
    ["Brskalnik za layerling", "Brskalnik za urejevalnik"],
    ["spletnega mesta layerling.com", "spletnega mesta tools.3dnaklik.si"],
    ["znova odprite layerling", "znova odprite urejevalnik"],
  ],
  "error.newerDesign": [
    ["shranjena z layerlingom {saved}", "shranjena z različico urejevalnika {saved}"],
    ["nameščena aplikacija ali tvoj strežnik bosta morda potrebovala posodobitev", "nameščena aplikacija bo morda potrebovala posodobitev"],
  ],
  "notice.newerDesignOpened": [["z layerlingom {saved}", "z različico urejevalnika {saved}"]],
  "notice.backupNoDesigns": [["nobenega projekta Layerling", "nobenega projekta"]],
  "newerDesign.title": [["iz novejšega layerlinga", "iz novejše različice urejevalnika"]],
  "newerDesign.body": [["Imaš layerling {current}.", "Imaš različico urejevalnika {current}."]],
  "lazyPanel.failed": [["Tega dela programa layerling", "Tega dela urejevalnika"]],
  "import.fromTinkercadHint": [["Ni del layerlinga:", "Ni del tega urejevalnika:"]],
  "workspace.spaceMouse3dxHint": [
    ["izvajajo ukaze layerlinga", "izvajajo ukaze urejevalnika"],
    ["pod Layerling.", "pod 3DnaKlik."],
  ],
  "workspace.spaceMouse3dxConnected": [["pod Layerling.", "pod 3DnaKlik."]],
  "crash.backupUnanswered": [["druge zavihke layerling", "druge zavihke urejevalnika"]],
  "mold.autoPartingHint": [["Layerling poišče", "Urejevalnik poišče"]],
  "mold.directionHint": [["Layerling oceni", "Urejevalnik oceni"]],
};

export const BRAND_REWRITES: Readonly<Record<"en" | "sl", Partial<Record<MessageKey, Rewrite>>>> = { en: EN, sl: SL };

/**
 * Sentences about upstream layerling itself, which keep its name wherever no rewrite above words them for us: its
 * donation ask (switched off here by NEXT_PUBLIC_SUPPORT_HINT=off), the steps for its own local installer, a community
 * tool named after it, its videos, and how to host it yourself.
 */
// The keys are typed as a list and kept as a set of strings: a ReadonlySet<MessageKey> made tsc compare the two set
// types over all 7,600 keys, and the type check ran for minutes until it gave up.
const UPSTREAM_SENTENCE_KEYS: readonly MessageKey[] = [
  "dashboard.sponsor",
  "supportNudge.title",
  "supportNudge.body",
  "supportNudge.more",
  "dashboard.updateLocalHint",
  "dashboard.updateBannerLocal",
  "welcome.switchImportLink",
  "welcome.switchImport",
  "welcome.videosTitle",
  "welcome.localBody",
  "welcome.groupAiBody",
];
export const UPSTREAM_SENTENCES: ReadonlySet<string> = new Set<string>(UPSTREAM_SENTENCE_KEYS);

/** Sentences that name upstream's web address as this site's: other languages show our English wording. */
const ENGLISH_ELSEWHERE_KEYS: readonly MessageKey[] = ["notice.storageBroken"];
export const ENGLISH_ELSEWHERE: ReadonlySet<string> = new Set<string>(ENGLISH_ELSEWHERE_KEYS);

/**
 * The program's name as a word, also with a case ending (layerlinga, layerlingu, layerling'in, layerling은) or in a
 * compound (layerling-Entwurf), but not inside an address (layerling.com, github.com/henmedia/layerling,
 * paypal@layerling.com), an MCP tool name (layerling_set_history_view) or a message type (layerling:hello).
 */
const PROGRAM_NAME = /(?<![\p{L}\p{N}_./@:])layerling(?![_/]|[.:][\p{L}\p{N}])/giu;
/** The quick test every sentence passes first; most never name the program. */
const MENTIONS_NAME = /layerling/i;

function renamed(text: string): string {
  return text.replace(PROGRAM_NAME, (word) => (word === "LAYERLING" ? BRAND_SHORT_NAME.toUpperCase() : BRAND_SHORT_NAME));
}

function rewritten(text: string, rewrite: Rewrite): string {
  let result = text;
  let complete = true;
  for (const [upstream, ours] of rewrite) {
    if (result.includes(upstream)) result = result.split(upstream).join(ours);
    else complete = false;
  }
  // A fragment upstream has since reworded: the rest of the sentence still must not read "layerling".
  return complete ? result : renamed(result);
}

/** A catalogue sentence as this installation shows it. `text` is what the catalogue gave for `language` and `key`. */
/**
 * Colours upstream applies only in its light theme and says so in the label, in every language as a bracket at the
 * end. Here there is one theme and they apply in it (workplaneGrid.ts, the theme generator), so the bracket goes.
 */
const LIGHT_THEME_ONLY: ReadonlySet<string> = new Set<string>([
  "workspace.backgroundColor",
  "workspace.surfaceColor",
  "workspace.sketchBackground",
  "workspace.sketchPlateColor",
  "workspace.sketchGridColor",
  "workspace.sketchGridMajorColor",
]);
const TRAILING_BRACKET = /\s*[(\uFF08][^()\uFF08\uFF09]*[)\uFF09]\s*$/;

export function brandText(language: Language, key: MessageKey, text: string): string {
  if (LIGHT_THEME_ONLY.has(key)) return text.replace(TRAILING_BRACKET, "");
  // A language without its own sentence shows the English one, and with it our English wording.
  const wording = language === "en" || language === "sl" ? language : text === MESSAGES_EN[key] ? "en" : null;
  // hasOwn: a key such as "constructor" is no sentence of ours.
  const rewrite = wording && Object.hasOwn(BRAND_REWRITES[wording], key) ? BRAND_REWRITES[wording][key] : undefined;
  if (rewrite) return rewritten(text, rewrite);
  if (!MENTIONS_NAME.test(text) || UPSTREAM_SENTENCES.has(key)) return text;
  if (ENGLISH_ELSEWHERE.has(key)) return rewritten(MESSAGES_EN[key], EN[key] ?? []);
  return renamed(text);
}

/**
 * The sentence as the catalogue has it, for telling whether a text is one of the interface's own (userErrors.ts):
 * undoes the renaming of the regex. A sentence reworded above is not one of these, and none of them reads as English
 * in another language.
 */
export function unbranded(text: string): string {
  return text.replace(/3DnaKlik/g, "layerling").replace(/3DNAKLIK/g, "LAYERLING");
}
