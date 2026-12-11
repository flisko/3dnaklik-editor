"use client";

import { LoaderCircle } from "lucide-react";
import { buyCreditsUrl } from "@/lib/forkAccount";
import { AiApiError } from "@/lib/forkAiClient";
import { aiText, errorInfo, type AiLang, type ErrorAction } from "@/lib/forkAiStrings";

/**
 * 3DnaKlik fork: pieces the AI panel's views share (components/ForkAiPanel.tsx): the error with its next action, the
 * spinner line and the "Buy credits" link. They sit in the dock's conversation, which is the one live region
 * (ForkAiDock.tsx): none of them is a live region of its own, so each line is read once.
 */

/** The code of anything a call threw: the server's word, `network`, or `unknown`. */
export function errorCode(error: unknown): string {
  if (error instanceof AiApiError) return error.code;
  if (error && typeof error === "object" && typeof (error as { code?: unknown }).code === "string") return (error as { code: string }).code;
  return "unknown";
}

export function BuyCreditsLink({ lang, className = "fork-ai-link" }: { lang: AiLang; className?: string }) {
  return (
    <a className={className} href={buyCreditsUrl(lang)} target="_blank" rel="noopener">
      {aiText(lang).buyCredits}
    </a>
  );
}

/**
 * A clear sentence and the next action: Buy credits, Try again or Reload the page. The sentence is `code`'s, or `info`
 * when the caller words it itself (the sign-in view, whose codes read differently from a build's).
 */
export function AiErrorNotice({ code, info, lang, onRetry, children }: {
  code?: string;
  info?: { text: string; action: ErrorAction };
  lang: AiLang;
  onRetry?: () => void;
  children?: React.ReactNode;
}) {
  const text = aiText(lang);
  const { text: sentence, action } = info ?? errorInfo(code ?? "unknown", lang);
  return (
    <div className="fork-ai-error">
      <p>{sentence}</p>
      <div className="fork-ai-row">
        {action === "buy" ? <BuyCreditsLink lang={lang} className="fork-ai-button-link" /> : null}
        {action === "retry" && onRetry ? <button type="button" onClick={onRetry}>{text.tryAgain}</button> : null}
        {action === "reload" ? <button type="button" onClick={() => window.location.reload()}>{text.reload}</button> : null}
        {children}
      </div>
    </div>
  );
}

/** A line with a turning circle (still under reduced motion: see forkAiPanel.css). */
export function AiBusy({ children }: { children: React.ReactNode }) {
  return (
    <p className="fork-ai-busy">
      <LoaderCircle className="fork-ai-spinner" size={16} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
