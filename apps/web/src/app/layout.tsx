import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./dashboard.css";
import "./historyView.css";
import "./notes.css";
import "./tape.css";
import "./myShapes.css";
import "./shapeLibrary.css";
import "./attachments.css";
import "./viewCube.css";
import "./secondView.css";
import "./viewScrollbars.css";
import "./shortcuts.css";
import "./ribbonButtons.css";
import "./sketchImage.css";
import "./sketchLock.css";
import "./dashboardSelect.css";
import "./focusMode.css";
import "./fileBackups.css";
import "./drawingDimensions.css";
import { DiagnoseStrip } from "@/components/DiagnoseStrip";
import { HtmlSettingsRestore } from "@/components/HtmlSettingsRestore";
import { PointerKind } from "@/components/PointerKind";
import { NewVersionNotice } from "@/components/NewVersionNotice";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";
import { BRAND_PALETTE, BRAND_STYLESHEET_HREF, BRAND_STYLESHEET_ID } from "@/lib/appTheme";
import { BRAND_LOGO_FAVICON_BOOT_SCRIPT } from "@/lib/brandLogo";
import { DOM_MUTATION_GUARD_SCRIPT } from "@/lib/domMutationGuard";
import { EDITOR_PROFILE_ELEMENT_ID, parseEditorProfile } from "@/lib/editorProfile";
import { START_BOOT_SCRIPT } from "@/lib/forkLanding";
import { landingMetadata } from "@/lib/forkLandingMeta";
import { FRAMED_SCROLL_GUARD_SCRIPT } from "@/lib/framedScrollGuard";
import { LANGUAGE_BOOT_SCRIPT } from "@/lib/i18n";
import { SHAPE_COLORS_BOOT_SCRIPT } from "@/lib/shapeColors";
import { SIMPLE_MODE_BOOT_SCRIPT } from "@/lib/simpleMode";
import { STORAGE_STAND_IN_SCRIPT } from "@/lib/storageStandIn";
import { TOOLBAR_SIZE_BOOT_SCRIPT } from "@/lib/toolbarSize";
import { VIEW_CUBE_POSITION_BOOT_SCRIPT } from "@/lib/viewCubePosition";

// 3DnaKlik fork: the product name, origin and description of this installation (README "3DnaKlik fork"). Title,
// description, canonical, language versions and the structured data are the start page's (lib/forkLanding.ts):
// English here for /, Slovenian in app/sl/page.tsx; the structured data stands in the landing itself (ForkLanding.tsx),
// so it is in the language of the page and stays once the app runs.

// Chrome and Edge announce "this can be installed" once, often before React is
// running. The event is kept for the start page's install button
// (InstallAppHint); preventDefault only stops the small bar on phones.
const INSTALL_PROMPT_SCRIPT = `window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__layerlingInstallPrompt=e;window.dispatchEvent(new Event("layerling-install-prompt"))});window.addEventListener("appinstalled",function(){window.__layerlingInstallPrompt=null;window.dispatchEvent(new Event("layerling-install-prompt"))});`;

export const metadata: Metadata = {
  ...landingMetadata("en"),
  manifest: "/manifest.webmanifest",
  icons: {
    // Das SVG ist das eigentliche Symbol; die .ico steht daneben fuer alles,
    // was stur /favicon.ico abholt, statt in den Kopf zu sehen.
    icon: [
      { url: "/assets/layerling/layerling-logo.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    // iOS nimmt hier ausschliesslich PNG. Stand da ein SVG, legte
    // "Zum Home-Bildschirm" einen Schnappschuss der Seite ab statt des Symbols.
    apple: { url: "/assets/layerling/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export const viewport: Viewport = {
  // Faerbt die Leiste des Browsers und, wenn layerling als App laeuft, deren
  // Titelzeile. Die Werte sind die der Werkzeugleiste, hell wie dunkel.
  themeColor: "#0a0a14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const editorProfile = parseEditorProfile(process.env.LAYERLING_EDITOR_PROFILE ?? "");
  return (
    // Translate tools add classes such as translated-ltr to <html>; that must not end in a hydration error (#191).
    // The browser may translate into a language layerling does not speak (#681); the page's language is set first
    // thing, so it does not translate a language into itself, and names people gave stay out of it (translate="no").
    <html lang="en" data-theme="dark" data-palette={BRAND_PALETTE} style={{ colorScheme: "dark" }} suppressHydrationWarning>
      <head>
        {/* First of all: a browser that refuses its storage throws wherever a setting is read. */}
        <script dangerouslySetInnerHTML={{ __html: STORAGE_STAND_IN_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LANGUAGE_BOOT_SCRIPT }} />
        {/* 3DnaKlik: what this visit shows first, before the first paint (lib/forkLanding.ts START_BOOT_SCRIPT). */}
        <script dangerouslySetInnerHTML={{ __html: START_BOOT_SCRIPT }} />
        {/* Before any of React's scripts: a page rearranged by Translate must not crash it (#186). */}
        <script dangerouslySetInnerHTML={{ __html: DOM_MUTATION_GUARD_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: TOOLBAR_SIZE_BOOT_SCRIPT }} />
        {editorProfile ? (
          <script
            id={EDITOR_PROFILE_ELEMENT_ID}
            type="application/json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(editorProfile).replace(/</g, "\\u003c") }}
          />
        ) : null}
        <script dangerouslySetInnerHTML={{ __html: SIMPLE_MODE_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: SHAPE_COLORS_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: VIEW_CUBE_POSITION_BOOT_SCRIPT }} />
        {/* 3DnaKlik: framed in the main site, the mouse wheel stays in the editor (framedScrollGuard.ts). */}
        <script dangerouslySetInnerHTML={{ __html: FRAMED_SCROLL_GUARD_SCRIPT }} />
        {/* 3DnaKlik: the brand theme (appTheme.ts), after the app's CSS and before the first paint. */}
        <link id={BRAND_STYLESHEET_ID} rel="stylesheet" href={BRAND_STYLESHEET_HREF} />
        <link rel="preload" href="/assets/3dnaklik/fonts/space-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/assets/3dnaklik/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: BRAND_LOGO_FAVICON_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: INSTALL_PROMPT_SCRIPT }} />
        <HtmlSettingsRestore />
        <PointerKind />
        {children}
        <ServiceWorkerRegistration />
        <DiagnoseStrip />
        <NewVersionNotice />
      </body>
    </html>
  );
}
