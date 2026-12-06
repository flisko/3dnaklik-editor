import type { Language } from "@/lib/languages";

/**
 * 3DnaKlik fork: what the footer adds for this installation. The way to the print service, the credit to the project
 * this editor is built on, and the label of the link to this fork's source (AGPL-3.0 §13). English and Slovenian;
 * every other language reads English.
 */

/** Upstream: the project this editor is a modified version of. */
export const UPSTREAM_SOURCE_URL = "https://github.com/henmedia/layerling";

/** The instant quote of the print service, in the visitor's language where the site has it. */
export function orderPrintUrl(language: Language): string {
  return language === "sl" ? "https://3dnaklik.si/sl/quote" : "https://3dnaklik.si/en/quote";
}

type FooterText = { orderPrint: string; orderPrintTitle: string; builtOn: string; sourceCode: string };

const TEXT: Readonly<Record<"en" | "sl", FooterText>> = {
  en: {
    orderPrint: "Order the 3D print → 3DnaKlik",
    orderPrintTitle: "Upload your STL or 3MF and get an instant price from 3DnaKlik",
    builtOn: "Built on layerling (AGPL-3.0)",
    sourceCode: "Source code",
  },
  sl: {
    orderPrint: "Naroči 3D tisk → 3DnaKlik",
    orderPrintTitle: "Naloži STL ali 3MF in takoj dobi ceno tiska pri 3DnaKlik",
    builtOn: "Temelji na odprtokodnem programu layerling (AGPL-3.0)",
    sourceCode: "Izvorna koda",
  },
};

export function footerText(language: Language): FooterText {
  return language === "sl" ? TEXT.sl : TEXT.en;
}
