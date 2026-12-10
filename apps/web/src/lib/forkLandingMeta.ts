import type { Metadata } from "next";
import { LANDING_META, LANDING_PATH, SITE_ORIGIN, SOCIAL_CARD_PATH, type LandingLanguage } from "@/lib/forkLanding";

/**
 * 3DnaKlik fork: the head of each start page (layout.tsx for /, app/sl/page.tsx for /sl/). Indexed, with each page
 * its own canonical and both named as each other's language versions; English is also the one for everyone else.
 * An editor address (/?editor=1&project=...) is the same exported file, so it names the start page as its canonical.
 */
export function landingMetadata(language: LandingLanguage): Metadata {
  const meta = LANDING_META[language];
  const other: LandingLanguage = language === "sl" ? "en" : "sl";
  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: meta.title,
    description: meta.description,
    applicationName: meta.name,
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    alternates: {
      canonical: LANDING_PATH[language],
      languages: { en: LANDING_PATH.en, sl: LANDING_PATH.sl, "x-default": LANDING_PATH.en },
    },
    openGraph: {
      type: "website",
      siteName: meta.name,
      title: meta.title,
      description: meta.description,
      url: LANDING_PATH[language],
      locale: meta.ogLocale,
      alternateLocale: [LANDING_META[other].ogLocale],
      images: [{ url: SOCIAL_CARD_PATH, width: 1280, height: 640, type: "image/png", alt: meta.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: [SOCIAL_CARD_PATH],
    },
  };
}
