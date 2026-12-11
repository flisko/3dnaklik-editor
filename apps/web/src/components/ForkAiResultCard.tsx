"use client";

import { CircleCheck, TriangleAlert } from "lucide-react";
import { AiBusy } from "@/components/ForkAiCommon";
import type { BuildState } from "@/components/ForkAiBuildView";
import { lastPicture, printBadge, type PrintBadge } from "@/lib/forkAiStream";
import { aiText, credits, printCheckLines, type AiLang } from "@/lib/forkAiStrings";

/**
 * 3DnaKlik fork: the card a finished AI build ends with (the mockup's screen 4): the last picture Claude took, its
 * summary, the print check, Order a print as the main action, Download STL, and what it cost with what is left. An
 * earlier build, folded into the conversation (ForkAiConversation.tsx), shows the same card without its actions: they
 * would act on the design as it is now.
 */

/**
 * What a build cost, as the server's `charged` says: the price names the amount, `left` what the balance holds after
 * it. Nothing is assumed: without the price it only says that credits were used.
 */
export function costLine(state: Pick<BuildState, "charged" | "stopped">, price: number | null, left: number | null, lang: AiLang, stopped = state.stopped): string {
  const text = aiText(lang);
  if (!state.charged) return stopped ? text.stoppedNone : text.noneUsed;
  if (price === null) return stopped ? text.stoppedCharged : text.charged;
  const spent = credits(price, lang);
  if (stopped) return text.stoppedUsed(spent);
  return left !== null ? text.usedLeft(spent, left) : text.used(spent);
}

export type ResultActions = { onOrderPrint: () => void; onDownload: () => void; onCheckPrint: () => void };

function Badge({ lang, badge }: { lang: AiLang; badge: PrintBadge }) {
  const text = aiText(lang);
  if (badge.ok) {
    return (
      <p className="fork-ai-badge-line ok">
        <CircleCheck size={15} aria-hidden="true" />
        <span>{text.badgeOk}</span>
      </p>
    );
  }
  return (
    <>
      <p className="fork-ai-badge-line warn">
        <TriangleAlert size={15} aria-hidden="true" />
        <span>{text.badgeIssues(badge.count)}</span>
      </p>
      <ul className="fork-ai-check">
        {badge.names.map((name) => <li key={name}>{name}</li>)}
      </ul>
    </>
  );
}

export function ForkAiResultCard({ lang, state, price, left, actions, orderRef }: {
  lang: AiLang;
  state: BuildState;
  price: number | null;
  left: number | null;
  /** Null for an earlier build: the card only tells what it did. */
  actions: ResultActions | null;
  /** Order a print, for the focus when the build ends (ForkAiPanel.tsx). */
  orderRef?: React.Ref<HTMLButtonElement>;
}) {
  const text = aiText(lang);
  const badge = printBadge(state.entries.flatMap((entry) => (entry.kind === "step" ? [entry] : [])), lang);
  const summary = state.summary || (state.status === "failed" ? text.failedBuild : "");
  // From the steps themselves (each picture's URL is made once): no second copy of it in the build's state.
  const picture = lastPicture(state.entries);
  return (
    <div className="fork-ai-card">
      {picture ? <img className="fork-ai-card-picture" src={picture} alt={text.picture} /> : null}
      {summary ? <p className="fork-ai-summary">{summary}</p> : null}
      {badge ? <Badge lang={lang} badge={badge} /> : null}
      {actions ? (
        <>
          <button ref={orderRef} className="icon-tag-ok fork-ai-primary" type="button" onClick={actions.onOrderPrint}>{text.orderPrint}</button>
          <div className="fork-ai-card-row">
            <button type="button" onClick={actions.onDownload}>{text.downloadStl}</button>
            {/* The build ran no check of its own: the editor's check is one click away. */}
            {badge ? null : <button type="button" onClick={actions.onCheckPrint} disabled={state.check.running}>{text.checkPrint}</button>}
          </div>
          {state.check.running ? <AiBusy>{text.checking}</AiBusy> : null}
          {state.check.answer ? (
            <ul className="fork-ai-check" aria-label={text.checkPrint}>
              {printCheckLines(state.check.answer, lang).map((line) => <li key={line}>{line}</li>)}
            </ul>
          ) : null}
          {state.check.error ? <p className="fork-ai-error-text">{state.check.error}</p> : null}
        </>
      ) : null}
      <p className="fork-ai-cost">{costLine(state, price, left, lang)}</p>
      {actions ? <p className="fork-ai-note">{text.undoNote}</p> : null}
    </div>
  );
}
