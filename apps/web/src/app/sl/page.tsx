import type { Metadata } from "next";
import Home from "../page";
import { PageLanguageProvider } from "@/components/ForkLanding";
import { landingMetadata } from "@/lib/forkLandingMeta";

/**
 * 3DnaKlik fork: the Slovenian start page, /sl/. The whole editor, like /, but exported with the landing in Slovenian
 * and a Slovenian head, so a search engine finds a Slovenian page under its own address (lib/forkLanding.ts). The
 * address also sets the interface language (languageParam.ts), and scripts/fork-export-pages.mjs gives the exported
 * file <html lang="sl">.
 */
export const metadata: Metadata = landingMetadata("sl");

export default function SlovenianStart() {
  return (
    <PageLanguageProvider language="sl">
      <Home />
    </PageLanguageProvider>
  );
}
