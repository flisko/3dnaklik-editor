"use client";

import { ChevronRight } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { ForkAiBuildStream } from "@/components/ForkAiBuildStream";
import type { BuildState } from "@/components/ForkAiBuildView";
import { PrivacyLine } from "@/components/ForkAiRequest";
import { ForkAiResultCard } from "@/components/ForkAiResultCard";
import { clip } from "@/lib/forkAiStream";
import { aiText, credits, type AiLang } from "@/lib/forkAiStrings";

/**
 * 3DnaKlik fork: items of the AI dock's conversation (components/ForkAiPanel.tsx): the visitor's request, the welcome
 * of a fresh dock, and an earlier build, folded into one line once a follow-up is sent.
 */

/** The visitor's request, a bubble on the right (with the photo, when one was sent). */
export function RequestBubble({ lang, prompt, photo }: { lang: AiLang; prompt: string; photo: File | null }) {
  const text = aiText(lang);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!photo) return;
    const objectUrl = URL.createObjectURL(photo);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);
  return (
    <div className="fork-ai-bubble">
      {photo && url ? <img src={url} alt={text.photoAlt} /> : null}
      <p>{prompt || photo?.name}</p>
    </div>
  );
}

/** A fresh dock: what it does, the sign-up credits while signed out, and who processes a request. */
export function Welcome({ lang, signedOut }: { lang: AiLang; signedOut: boolean }) {
  const text = aiText(lang);
  return (
    <div className="fork-ai-welcome">
      <ul className="fork-ai-pitch">
        {text.pitch.map((line) => <li key={line}>{line}</li>)}
      </ul>
      {signedOut ? <p className="fork-ai-bonus">{text.signUpBonus}</p> : null}
      <PrivacyLine lang={lang} />
    </div>
  );
}

/** A finished build, as it was when a follow-up was sent: the request, the credits left after it, its price. */
export type EarlierRun = { key: number; prompt: string; photo: File | null; state: BuildState; price: number | null; left: number | null };

/**
 * An earlier build in one line ("Raspberry Pi 4 case · 14 steps · 3 credits"), which opens to the build as it was:
 * the request, the steps and the result card, without the actions (they would act on the design as it is now).
 */
export function ForkAiEarlierRun({ lang, run }: { lang: AiLang; run: EarlierRun }) {
  const text = aiText(lang);
  const id = useId();
  const [open, setOpen] = useState(false);
  const steps = run.state.entries.filter((entry) => entry.kind === "step").length;
  // What the server charged: the build's price, or (price unknown) that credits were used, as the card says; else none.
  const used = !run.state.charged ? credits(0, lang) : run.price !== null ? credits(run.price, lang) : text.charged.replace(/\.$/, "");
  return (
    <div className={`fork-ai-run ${open ? "open" : ""}`}>
      <button type="button" className="fork-ai-run-line" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen((value) => !value)}>
        <ChevronRight className="fork-ai-run-chevron" size={14} aria-hidden="true" />
        {text.runLine(clip(run.prompt), steps, used)}
      </button>
      {open ? (
        <div id={id} className="fork-ai-run-body">
          <RequestBubble lang={lang} prompt={run.prompt} photo={run.photo} />
          <ForkAiBuildStream lang={lang} state={run.state} />
          <ForkAiResultCard lang={lang} state={run.state} price={run.price} left={run.left} actions={null} />
        </div>
      ) : null}
    </div>
  );
}
