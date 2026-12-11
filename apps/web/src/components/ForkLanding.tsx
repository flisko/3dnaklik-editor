"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { preload } from "react-dom";
import { BookOpen, Box, Check, Code, FileUp, FolderOpen, History, Keyboard, LayoutGrid, Pause, PenTool, Play, Plus, Printer, Sparkles, Spline, Wrench, type LucideIcon } from "lucide-react";
import { PROMPT_MAX, PROMPT_MIN, readEngine } from "@/lib/forkAiChoices";
import { aiPanelEnabled } from "@/lib/forkAiConfig";
import { storePendingRequest } from "@/lib/forkAiHandoff";
import { orderPrintUrl } from "@/lib/forkFooter";
import {
  GUIDE_PATH,
  HERO_VIDEO,
  LANDING_COPY,
  SHORTCUTS_PATH,
  SOURCE_URL,
  TUTORIALS_PATH,
  landingLanguage,
  landingStructuredData,
  startPathFor,
  type FeatureIcon,
  type LandingLanguage,
} from "@/lib/forkLanding";
import { showDesigns, useLeavingLandingShowsDesigns, useStartView } from "@/lib/forkStartView";
import { useLanguage } from "@/lib/useLanguage";
import "./forkLanding.css";

/**
 * 3DnaKlik fork: the start page as a landing page (lib/forkLanding.ts has the words and the reasons).
 *
 * Three pieces, hooked into upstream's page.tsx with one line each:
 * - ForkStaticStart is what the exported HTML holds before the app runs (upstream drew nothing there but a hidden
 *   text for search engines). It is the same landing a first-time visitor then sees, in the language of the address.
 * - ForkLandingHero stands at the top of the start page while it shows the landing (lib/forkStartView.ts), in place
 *   of upstream's welcome guide; its buttons are the start page's own "new design" and "open a file", and with
 *   designs stored "Continue" (the last one) and "My designs". While it stands, forkLanding.css hides the rest of
 *   upstream's start page (the tiles, the hints, the designs): a visit to / sees the website, not the workshop.
 * - ForkLandingSections stand under it: how it works, features, printing, questions, links. Under the designs only
 *   the printing and the links stay.
 */

/** The language of the page that was exported (/ English, /sl/ Slovenian), for the render before the app runs. */
const PageLanguage = createContext<LandingLanguage>("en");

export function PageLanguageProvider({ language, children }: { language: LandingLanguage; children: ReactNode }) {
  return <PageLanguage.Provider value={language}>{children}</PageLanguage.Provider>;
}

const FEATURE_ICONS: Record<FeatureIcon, LucideIcon> = {
  shapes: Box,
  edges: Spline,
  sketch: PenTool,
  threads: Wrench,
  print: Printer,
  files: FileUp,
};

/** The language to write in: the one given (the exported page's), else the interface's. */
function useLandingLanguage(given?: LandingLanguage): LandingLanguage {
  const live = useLanguage();
  return given ?? landingLanguage(live);
}

/** A plain click on the link runs the start page's own action; a click for a new tab keeps the link. */
function inPage(action: (() => void) | undefined) {
  if (!action) return undefined;
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    action();
  };
}

/** The browser's storage, or null where it is blocked. */
function browserStorage(kind: "localStorage" | "sessionStorage"): Storage | null {
  try {
    return window[kind];
  } catch {
    return null;
  }
}

/**
 * The hero's prompt: describing a part opens a new design with the AI dock filled in, not sent (the visitor presses
 * the priced Build there). It contacts nobody: the request waits in sessionStorage (lib/forkAiHandoff.ts), never in
 * the address, and nothing of the AI panel is imported. A form to "/" with the hidden editor=1 is the same address as
 * the "new design" link, so it also works before the page is hydrated; the submit handler stores the request first.
 */
function LandingPrompt({ copy, onCreate }: { copy: { promptLabel: string; promptPlaceholder: string; promptBuild: string; promptShort: string }; onCreate?: () => void }) {
  const id = useId();
  const [prompt, setPrompt] = useState("");
  const [short, setShort] = useState(false);
  if (!aiPanelEnabled()) return null;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    const length = prompt.trim().length;
    // Blank: a new empty design, as the "new design" link does (the native GET goes on statically).
    if (length === 0) {
      if (onCreate) {
        event.preventDefault();
        onCreate();
      }
      return;
    }
    if (length < PROMPT_MIN || prompt.length > PROMPT_MAX) {
      event.preventDefault();
      setShort(true);
      return;
    }
    storePendingRequest(browserStorage("sessionStorage"), { prompt, engine: readEngine(browserStorage("localStorage")) });
    // In the app the start page's own action opens the design; on the static pages the form goes to /?editor=1.
    if (onCreate) {
      event.preventDefault();
      onCreate();
    }
  };
  return (
    <form className="fl-prompt" action="/" method="get" onSubmit={submit}>
      <input type="hidden" name="editor" value="1" />
      <label className="fl-prompt-label" htmlFor={id}>
        {copy.promptLabel}
      </label>
      <div className="fl-prompt-row">
        <textarea
          id={id}
          className="fl-prompt-input"
          rows={1}
          value={prompt}
          maxLength={PROMPT_MAX}
          placeholder={copy.promptPlaceholder}
          aria-describedby={short ? `${id}-short` : undefined}
          onChange={(event) => {
            setPrompt(event.currentTarget.value);
            setShort(false);
          }}
          onKeyDown={(event) => {
            // Enter builds, Shift+Enter is a new line; a word still being composed (Japanese, Chinese, Korean) is not sent.
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
            event.preventDefault();
            // Safari before 16 has no requestSubmit: a click on Build submits the same way (validation and onSubmit).
            const form = event.currentTarget.form;
            if (!form) return;
            if (form.requestSubmit) form.requestSubmit();
            else form.querySelector<HTMLElement>("[type=submit]")?.click();
          }}
        />
        <button className="fl-button fl-button-primary fl-prompt-build" type="submit">
          <Sparkles size={18} strokeWidth={2.4} aria-hidden="true" />
          <span>{copy.promptBuild}</span>
        </button>
      </div>
      {short ? (
        <p className="fl-prompt-short" id={`${id}-short`} role="status">
          {copy.promptShort}
        </p>
      ) : null}
    </form>
  );
}

/** A design stored in this browser, as the landing names it. */
export type LandingDesign = { name: string; updatedAt: number };

/**
 * The landing's top. In the app it shows while the start page is on the landing (lib/forkStartView.ts) and leads a
 * visitor with designs to them: "Continue" opens the last one, "My designs" shows the start page's designs.
 */
export function ForkLandingHero({
  language,
  onCreate,
  onOpenFile,
  designs,
  onContinue,
}: {
  language?: LandingLanguage;
  onCreate?: () => void;
  onOpenFile?: () => void;
  designs?: readonly LandingDesign[];
  onContinue?: () => void;
}) {
  const lang = useLandingLanguage(language);
  const copy = LANDING_COPY[lang];
  const inApp = !language;
  const view = useStartView();
  useLeavingLandingShowsDesigns(inApp);
  if (inApp && view === "designs") return null;

  const latest = inApp && onContinue && designs?.length ? designs.reduce((last, design) => (design.updatedAt > last.updatedAt ? design : last)) : null;
  const quoted = latest ? (lang === "sl" ? `„${latest.name}“` : `“${latest.name}”`) : "";
  const openDesigns = () => {
    showDesigns();
    window.scrollTo({ top: 0 });
  };

  return (
    <section className="fl-hero" aria-labelledby="fl-hero-title">
      <div className="fl-wrap fl-hero-grid">
        <div className="fl-hero-text">
          <h1 id="fl-hero-title" className="fl-hero-title">
            {copy.heroTitle}
          </h1>
          <p className="fl-hero-lead">{copy.heroLead}</p>
          <LandingPrompt copy={copy} onCreate={inApp ? onCreate : undefined} />
          {latest ? (
            <>
              <div className="fl-hero-actions">
                <button className="fl-button fl-button-primary fl-continue" type="button" onClick={onContinue} title={`${copy.continueDesign} ${quoted}`}>
                  <History size={19} strokeWidth={2.4} aria-hidden="true" />
                  <span>{copy.continueDesign}</span>
                  <span className="fl-design-name">{quoted}</span>
                </button>
                <button className="fl-button fl-button-secondary" type="button" onClick={openDesigns}>
                  <LayoutGrid size={19} strokeWidth={2.2} aria-hidden="true" />
                  <span>{copy.myDesigns}</span>
                  <span className="fl-count">{designs?.length}</span>
                </button>
              </div>
              <p className="fl-hero-hint">
                {copy.orStart[0]}
                <a className="fl-text-button" href="/?editor=1" onClick={inPage(onCreate)}>
                  {copy.orStart[1]}
                </a>
                {copy.orStart[2]}
                <button className="fl-text-button" type="button" onClick={onOpenFile}>
                  {copy.orStart[3]}
                </button>
                {copy.orStart[4]}
              </p>
            </>
          ) : (
            <>
              <div className="fl-hero-actions">
                {/* A link as well as a button: before the app runs, and for a new tab, /?editor=1 starts a new design. */}
                <a className="fl-button fl-button-primary" href="/?editor=1" onClick={inPage(onCreate)}>
                  <Plus size={20} strokeWidth={2.6} aria-hidden="true" />
                  <span>{copy.startDesign}</span>
                </a>
                <button className="fl-button fl-button-secondary" type="button" onClick={onOpenFile} aria-describedby="fl-open-hint">
                  <FolderOpen size={19} strokeWidth={2.2} aria-hidden="true" />
                  <span>{copy.openFile}</span>
                </button>
              </div>
              <p className="fl-hero-hint" id="fl-open-hint">
                {copy.openFileHint}
              </p>
            </>
          )}
          <ul className="fl-trust">
            {copy.trust.map((item) => (
              <li key={item}>
                <Check size={16} strokeWidth={3} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <HeroVideo lang={lang} />
      </div>
    </section>
  );
}

/**
 * The film beside the hero's text: AI building a part in the editor, a silent loop. It plays by itself only when the
 * visitor's system does not ask for less motion and their browser does not ask to save data, and only while it is in
 * view; the button over it pauses and plays it at any time (WCAG 2.2.2). Before the app runs, and for whoever does not
 * play it, its poster shows the editor's "What do you want to make?" card.
 */
/** Plays a film; a browser that refuses (no autoplay allowed) leaves the play button showing. Older ones return no promise. */
function startFilm(element: HTMLVideoElement, refused: () => void) {
  const started = element.play() as Promise<void> | undefined;
  started?.catch(refused);
}

function HeroVideo({ lang }: { lang: LandingLanguage }) {
  const copy = LANDING_COPY[lang];
  const video = HERO_VIDEO[lang];
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // The visitor's own pause outlasts scrolling away and back; a pause for being out of view does not.
  const stoppedByVisitor = useRef(false);
  // The poster is what the page shows first: fetched as early as the picture it replaced.
  preload(video.poster, { as: "image", fetchPriority: "high" });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const still = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (still || saving) {
      stoppedByVisitor.current = true;
      return;
    }
    const play = () => startFilm(element, () => setPlaying(false));
    if (typeof IntersectionObserver === "undefined") {
      play();
      return;
    }
    const watch = new IntersectionObserver(([entry]) => {
      if (stoppedByVisitor.current) return;
      if (entry?.isIntersecting) play();
      else element.pause();
    });
    watch.observe(element);
    return () => watch.disconnect();
  }, [video.src]);

  const toggle = () => {
    const element = ref.current;
    if (!element) return;
    if (element.paused) {
      stoppedByVisitor.current = false;
      startFilm(element, () => setPlaying(false));
    } else {
      stoppedByVisitor.current = true;
      element.pause();
    }
  };

  return (
    <figure className="fl-media">
      <div className="fl-shot">
        <video
          key={video.src}
          ref={ref}
          src={video.src}
          poster={video.poster}
          width={video.width}
          height={video.height}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          aria-label={copy.videoAlt}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <button className="fl-video-toggle" type="button" onClick={toggle} aria-label={playing ? copy.videoPause : copy.videoPlay}>
          {playing ? <Pause size={18} strokeWidth={2.4} aria-hidden="true" /> : <Play size={18} strokeWidth={2.4} aria-hidden="true" />}
        </button>
      </div>
      <figcaption className="fl-media-caption">{copy.videoCaption}</figcaption>
    </figure>
  );
}

export function ForkLandingSections({ language }: { language?: LandingLanguage }) {
  const lang = useLandingLanguage(language);
  const live = useLanguage();
  const copy = LANDING_COPY[lang];
  // The whole landing on the landing; under the designs (lib/forkStartView.ts) only the printing and the links.
  const full = useStartView() === "landing" || Boolean(language);

  // The address follows the language on the start page: /sl/ for Slovenian, / for the rest. Upstream's page puts "/"
  // back whenever it returns from the editor, and the language menu changes the language in place; both pass here.
  // Only once the app runs (no `language` given): the exported page keeps the address it was loaded from.
  useEffect(() => {
    if (language) return;
    const next = startPathFor(window.location.pathname, live);
    if (!next) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("lang");
    window.history.replaceState(null, "", `${next}${url.search}${url.hash}`);
  }, [language, live]);

  const learn: { href: string; icon: LucideIcon; label: [string, string]; external?: boolean }[] = [
    { href: TUTORIALS_PATH[lang], icon: BookOpen, label: copy.learn.tutorials },
    { href: GUIDE_PATH[lang], icon: BookOpen, label: copy.learn.guide },
    { href: SHORTCUTS_PATH[lang], icon: Keyboard, label: copy.learn.shortcuts },
    { href: SOURCE_URL, icon: Code, label: copy.learn.source, external: true },
  ];

  return (
    // id="welcome": the footer's link back to upstream's welcome guide lands here, on the page's own introduction.
    <div className="fl-sections" id="welcome">
      {full ? (
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(landingStructuredData(lang)).replace(/</g, "\\u003c") }} />

          <section className="fl-section" aria-labelledby="fl-steps-title">
            <div className="fl-wrap">
              <h2 id="fl-steps-title" className="fl-h2">
                {copy.stepsTitle}
              </h2>
              <ol className="fl-steps">
                {copy.steps.map((step, index) => (
                  <li key={step.title} className="fl-step">
                    <span className="fl-step-number" aria-hidden="true">
                      {index + 1}
                    </span>
                    <h3 className="fl-h3">{step.title}</h3>
                    <p>{step.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="fl-section" aria-labelledby="fl-features-title">
            <div className="fl-wrap">
              <h2 id="fl-features-title" className="fl-h2">
                {copy.featuresTitle}
              </h2>
              <p className="fl-section-lead">{copy.featuresLead}</p>
              <ul className="fl-features">
                {copy.features.map((feature) => {
                  const Icon = FEATURE_ICONS[feature.icon];
                  return (
                    <li key={feature.title} className="fl-feature">
                      <Icon size={22} strokeWidth={2} aria-hidden="true" className="fl-feature-icon" />
                      <h3 className="fl-h3">{feature.title}</h3>
                      <p>{feature.body}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </>
      ) : null}

      <section className="fl-section" aria-labelledby="fl-print-title">
        <div className="fl-wrap">
          <div className="fl-print">
            <div className="fl-print-text">
              <h2 id="fl-print-title" className="fl-h2">
                {copy.printTitle}
              </h2>
              <p>{copy.printBody}</p>
              <ul className="fl-print-points">
                {copy.printPoints.map((point) => (
                  <li key={point}>
                    <Check size={16} strokeWidth={3} aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div className="fl-print-action">
              <a className="fl-button fl-button-primary" href={orderPrintUrl(lang)} target="_blank" rel="noopener">
                <Printer size={19} strokeWidth={2.2} aria-hidden="true" />
                <span>{copy.printCta}</span>
              </a>
              <p className="fl-print-hint">{copy.printHint}</p>
            </div>
          </div>
        </div>
      </section>

      {full ? (
        <section className="fl-section" aria-labelledby="fl-faq-title">
          <div className="fl-wrap fl-faq-wrap">
            <h2 id="fl-faq-title" className="fl-h2">
              {copy.faqTitle}
            </h2>
            <div className="fl-faq">
              {copy.faq.map((item) => (
                <details key={item.q} className="fl-faq-item">
                  <summary>
                    <h3 className="fl-faq-q">{item.q}</h3>
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="fl-section fl-learn-section" aria-labelledby="fl-learn-title">
        <div className="fl-wrap">
          <h2 id="fl-learn-title" className="fl-h2">
            {copy.learnTitle}
          </h2>
          <ul className="fl-learn">
            {learn.map(({ href, icon: Icon, label: [title, text], external }) => (
              <li key={href}>
                <a href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
                  <Icon size={20} strokeWidth={2} aria-hidden="true" />
                  <span className="fl-learn-title">{title}</span>
                  <span className="fl-learn-text">{text}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="fl-other-language">
            <a href={copy.otherLanguage.href} hrefLang={copy.otherLanguage.hreflang} lang={copy.otherLanguage.hreflang}>
              {copy.otherLanguage.text}
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}

/**
 * The exported page before the app runs: upstream's top bar (only the brand: the search and the switches come with
 * the app), the landing, and a quiet spinner for an address that opens the editor (lib/forkLanding.ts START_BOOT_SCRIPT
 * decides which of them shows before the first paint).
 */
export function ForkStaticStart() {
  const lang = useContext(PageLanguage);
  const copy = LANDING_COPY[lang];
  return (
    <>
      <div className="fl-opening" role="status" aria-label={copy.opening}>
        <span className="fl-opening-spinner" aria-hidden="true" />
      </div>
      <main className="dashboard-shell fl-static">
        <header className="dashboard-topbar">
          <a className="dashboard-brand" href={lang === "sl" ? "/sl/" : "/"}>
            <img src="/assets/layerling/layerling-logo.svg" alt="" width={44} height={44} />
            <span className="dashboard-brand-text">
              <span className="dashboard-brand-name">3DnaKlik</span>
              <span className="dashboard-tagline" data-page-lang={lang}>
                {copy.tagline}
              </span>
            </span>
          </a>
        </header>
        <div className="dashboard-layout">
          <section className="dashboard-main fl-static-main">
            <ForkLandingHero language={lang} />
            <ForkLandingSections language={lang} />
          </section>
        </div>
      </main>
    </>
  );
}
