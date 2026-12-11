import type { Engine } from "@/lib/forkAiChoices";

/**
 * 3DnaKlik fork: the words of the front door on an empty design (components/ForkAiFrontDoor.tsx), in English and
 * Slovenian (informal and gender-neutral, in the site's voice), and the few words the AI panel says the same way: its
 * language, the engine names and the privacy line. lib/forkAiStrings.ts takes those from here, so each is written once,
 * and the front door, a small chunk of its own, never carries the panel's strings. Pure: no React, no network.
 */

export type AiLang = "en" | "sl";

/** The panel's language: Slovenian for Slovenian, English for every other interface language (as the footer does). */
export function aiLang(language: string): AiLang {
  return language === "sl" ? "sl" : "en";
}

/** The privacy policy in the panel's language: the configured page, its /sl/ swapped for /en/ in English. */
export function privacyUrl(lang: AiLang, configured: string | undefined = process.env.NEXT_PUBLIC_PRIVACY_URL): string {
  const url = configured?.trim() ?? "";
  return lang === "en" ? url.replace("/sl/", "/en/") : url;
}

/** Who processes a request: said before the first one, in the dock's welcome and under the front door's composer. */
export const PRIVACY: Record<AiLang, { before: string; link: string }> = {
  en: { before: "AI requests are processed by Anthropic (Claude) and Meshy (3D models). ", link: "Privacy policy" },
  sl: { before: "Zahteve AI obdelujeta Anthropic (Claude) in Meshy (3D modeli). ", link: "Politika zasebnosti" },
};

/** The engine switch: its name, and the short name of each engine. */
export const ENGINE_LEGEND: Record<AiLang, string> = { en: "Engine", sl: "Način" };
export const ENGINE_LABELS: Record<AiLang, Record<Engine, string>> = {
  en: { auto: "Auto", cad: "Editable part", mesh: "Sculpted shape" },
  sl: { auto: "Samodejno", cad: "Urejljiv del", mesh: "Oblikovan model" },
};

/** A chosen file that is no picture. */
export const PHOTO_ONLY_IMAGES: Record<AiLang, string> = {
  en: "Choose a picture file (JPG, PNG or WebP).",
  sl: "Izberi slikovno datoteko (JPG, PNG ali WebP).",
};

export const FRONT_DOOR_TEXT = {
  en: {
    heading: "What do you want to make?",
    subtitle: "Describe it and AI builds it right here, as shapes you can change. Or start from a drawing with sizes, or a photo.",
    placeholder: "e.g. a case for a Raspberry Pi 4 with a 30 mm fan and a USB-C opening",
    build: "Build",
    photo: "Photo or drawing",
    examples: "Examples",
    startEmpty: "Or start with an empty design",
    off: "Don't show this again",
  },
  sl: {
    heading: "Kaj želiš narediti?",
    subtitle: "Opiši predmet in AI ga zgradi kar tukaj, iz oblik, ki jih lahko spreminjaš. Lahko pa začneš z risbo z merami ali fotografijo.",
    placeholder: "npr. ohišje za Raspberry Pi 4 s 30 mm ventilatorjem in odprtino za USB-C",
    build: "Zgradi",
    photo: "Fotografija ali risba",
    examples: "Primeri",
    // The editor's own word for a design is "projekt" (messages.sl.ts: "Ustvari nov 3D projekt", "Obdržim prazen
    // projekt?"): its instrumental, with the adjective agreeing (masculine "praznim", not the feminine "prazno").
    startEmpty: "Ali začni s praznim projektom",
    off: "Tega ne prikazuj več",
  },
} as const satisfies Record<AiLang, Record<string, string>>;

/** The example chips: what each says, and the whole request it puts in the field. */
export const FRONT_DOOR_EXAMPLES: Record<AiLang, readonly { label: string; prompt: string }[]> = {
  en: [
    { label: "Raspberry Pi 4 case", prompt: "A case for a Raspberry Pi 4 with openings for every port and a 30 mm fan on top" },
    { label: "Wall hook for a 2 kg bag", prompt: "A wall hook that holds a 2 kg bag, with two countersunk screw holes" },
    { label: "Cable clips, 6 mm", prompt: "A set of four cable clips for 6 mm cables that screw to a desk" },
    { label: "Phone stand", prompt: "A phone stand at a 60° angle with a slot for the charging cable" },
  ],
  sl: [
    { label: "Ohišje za Raspberry Pi 4", prompt: "Ohišje za Raspberry Pi 4 z odprtinami za vse priključke in 30 mm ventilatorjem na vrhu" },
    { label: "Kavelj za torbo do 2 kg", prompt: "Stenski kavelj, ki drži torbo do 2 kg, z dvema ugreznjenima luknjama za vijake" },
    { label: "Sponke za kable, 6 mm", prompt: "Štiri sponke za kable s premerom 6 mm, ki se privijejo na mizo" },
    { label: "Stojalo za telefon", prompt: "Stojalo za telefon pod kotom 60° z režo za polnilni kabel" },
  ],
};
