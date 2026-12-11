"use client";

import { Box, Camera, CircleDashed, ClipboardCheck, Combine, Copy, LoaderCircle, Spline, SquareDashed, Wrench, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { BuildState } from "@/components/ForkAiBuildView";
import { foldStream, streamLines, type StepKind, type StepLine } from "@/lib/forkAiStream";
import { aiText, type AiLang } from "@/lib/forkAiStrings";

/**
 * 3DnaKlik fork: an AI build as it happens, in the dock's conversation (the mockup's screen 3): Claude's text as plain
 * paragraphs, each step with an icon for its kind, each picture Claude took as a thumbnail with its step as the
 * caption, the earlier steps folded into "+ N earlier steps", and "Thinking · N s" while Claude works out the next
 * step. The conversation is the dock's one live region; the ticking timer is hidden from it, so it is not read out
 * every second, and it ticks in a component of its own, so the stream is not built again every second.
 */

const ICONS: Record<StepKind, LucideIcon> = {
  shape: Box,
  hole: CircleDashed,
  walls: SquareDashed,
  edges: Spline,
  repeat: Copy,
  combine: Combine,
  look: Camera,
  check: ClipboardCheck,
  other: Wrench,
};

/** "Thinking · N s", counted every second from `since` (the build's last event). Hidden from the live region. */
function Thinking({ lang, since }: { lang: AiLang; since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [since]);
  return (
    <p className="fork-ai-thinking" aria-hidden="true">
      <LoaderCircle className="fork-ai-spinner" size={14} />
      <span>{aiText(lang).thinking(Math.max(0, Math.floor((now - since) / 1000)))}</span>
    </p>
  );
}

function Step({ line }: { line: StepLine }) {
  const Icon = ICONS[line.step];
  return (
    <li className={`fork-ai-step fork-ai-step-${line.status}`} data-key={line.key} tabIndex={-1}>
      <span className="fork-ai-step-icon" aria-hidden="true">
        <Icon size={13} />
      </span>
      <span>
        {line.text}
        {line.count > 1 ? <span className="fork-ai-muted"> ×{line.count}</span> : null}
      </span>
    </li>
  );
}

export function ForkAiBuildStream({ lang, state }: { lang: AiLang; state: BuildState }) {
  const text = aiText(lang);
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  /** The first step "+ N earlier steps" brought back: the focus goes there, not to the page. */
  const focusKey = useRef<string | null>(null);
  useEffect(() => {
    const key = focusKey.current;
    if (!key) return;
    focusKey.current = null;
    const items = listRef.current?.querySelectorAll<HTMLElement>("[data-key]") ?? [];
    [...items].find((item) => item.dataset.key === key)?.focus();
  });

  const lines = useMemo(() => streamLines(state.entries, lang), [state.entries, lang]);
  const items = useMemo(() => foldStream(lines, expanded), [lines, expanded]);
  const last = lines[lines.length - 1];
  const thinking = state.phase === "running" && !(last?.kind === "step" && last.status === "running");
  return (
    <>
      {items.length ? (
        <ol ref={listRef} className="fork-ai-stream" aria-label={text.steps}>
          {items.map((item) => {
            if (item.kind === "more") {
              return (
                <li key={item.key} className="fork-ai-more">
                  <button
                    type="button"
                    onClick={() => {
                      focusKey.current = item.first;
                      setExpanded(true);
                    }}
                  >
                    {text.earlier(item.steps)}
                  </button>
                </li>
              );
            }
            if (item.kind === "text") {
              return (
                <li key={item.key} className="fork-ai-say">
                  <p>{item.text}</p>
                </li>
              );
            }
            if (item.picture) {
              return (
                <li key={item.key} className="fork-ai-look" data-key={item.key} tabIndex={-1}>
                  <figure>
                    <img src={item.picture} alt={item.text} />
                    {/* The picture's alt already says it: the caption is for the eye. */}
                    <figcaption aria-hidden="true">
                      <Camera size={12} />
                      <span>{item.text}</span>
                    </figcaption>
                  </figure>
                </li>
              );
            }
            return <Step key={item.key} line={item} />;
          })}
        </ol>
      ) : null}
      {thinking ? <Thinking lang={lang} since={state.lastEventAt} /> : null}
    </>
  );
}
