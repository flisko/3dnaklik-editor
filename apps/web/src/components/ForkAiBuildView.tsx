"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AiBusy, AiErrorNotice, errorCode } from "@/components/ForkAiCommon";
import { ForkAiBuildStream } from "@/components/ForkAiBuildStream";
import { costLine, ForkAiResultCard } from "@/components/ForkAiResultCard";
import { runBuild } from "@/lib/forkAiAgent";
import { CLEAR_SELECTION_EVENT, FIT_VIEW_EVENT } from "@/lib/forkAiConfig";
import { finishBuild, type BuildBalances } from "@/lib/forkAiClient";
import { beginAiRun } from "@/lib/forkAiRunFlag";
import { loadRuntime } from "@/lib/forkAiRuntime";
import type { BuildEntry } from "@/lib/forkAiStream";
import { aiText, credits, errorInfo, type AiLang } from "@/lib/forkAiStrings";
import { runEditorCommand } from "@/lib/forkEditorCommands";
import { localizedError } from "@/lib/userErrors";

/**
 * 3DnaKlik fork: an editable part built by Claude in the open design (lib/forkAiAgent.ts runs it). The state lives in
 * the panel's host, so closing the panel leaves the build running. The view reads as a conversation: Claude's text,
 * every step in plain words with its icon and every picture Claude takes (ForkAiBuildStream.tsx), then the result card
 * (ForkAiResultCard.tsx) with the summary, the last picture, the print check, what it cost and the way to the print.
 * Stop sits in the dock's footer while it builds (ForkAiBuildStop).
 */

export type BuildState = {
  phase: "idle" | "running" | "done" | "error";
  entries: BuildEntry[];
  summary: string;
  status: "done" | "cancelled" | "failed" | null;
  charged: boolean;
  /** A failed build's charge is known: the server answered its finish (the charging rule applies to failures too). */
  costKnown: boolean;
  stopped: boolean;
  errorCode: string | null;
  /** The description the build was started with, for starting it again. */
  prompt: string;
  /** The drawing or photo it was started with, if any: a restart sends it again. */
  photo: File | null;
  /**
   * The start was refused because a build of the user's is still open (its start answer was lost, a tab was closed):
   * its id, and Stop it's progress, its error, and whether it is stopped (ruling 21).
   */
  active: { id: string; stopping: boolean; stopped: boolean; error: string | null } | null;
  check: { running: boolean; answer: unknown; error: string | null };
  /** When the build last said something (its start, a turn, a step): "Thinking · N s" counts from there. */
  lastEventAt: number;
  /** Which build this is (0 before the first): the stream folds afresh for each, and a late check answer is dropped. */
  run: number;
  /**
   * The account's balance is the one after this build: its end came with the balances, or the account was read again
   * since. Until then the balance shown is from before it, and the result card does not say what is left.
   */
  balancesFresh: boolean;
};

const INITIAL: BuildState = {
  phase: "idle",
  entries: [],
  summary: "",
  status: null,
  charged: false,
  costKnown: false,
  stopped: false,
  errorCode: null,
  prompt: "",
  photo: null,
  active: null,
  check: { running: false, answer: null, error: null },
  lastEventAt: 0,
  run: 0,
  balancesFresh: false,
};

const CHECK_TIMEOUT_MS = 180_000;
const LIST_TIMEOUT_MS = 15_000;

export function useAiBuild({ lang, onBalances, onRefresh, onSignedOut }: {
  lang: AiLang;
  onBalances: (balances: BuildBalances) => void;
  /** Reads the account again; true once its balance is the one shown. */
  onRefresh: () => Promise<boolean>;
  onSignedOut: () => void;
}) {
  const [state, setState] = useState<BuildState>(INITIAL);
  const stateRef = useRef(state);
  stateRef.current = state;
  const controllerRef = useRef<AbortController | null>(null);
  const runs = useRef(0);
  // The callbacks of the latest render, for events that arrive later.
  const latest = useRef({ onBalances, onRefresh, onSignedOut });
  latest.current = { onBalances, onRefresh, onSignedOut };
  // The visitor touching the canvas stops the fitting for the rest of that build; the listeners go when it ends.
  const stopWatchingView = useRef<(() => void) | null>(null);
  /** Ends the run under way (lib/forkAiRunFlag.ts); a dock that goes away ends it without waiting for the build's end. */
  const endRunRef = useRef<(() => void) | null>(null);
  useEffect(() => () => {
    controllerRef.current?.abort();
    stopWatchingView.current?.();
    endRunRef.current?.();
  }, []);

  const start = useCallback((prompt: string, photo: File | null = null) => {
    // One build at a time: a second start while one runs does nothing.
    if (controllerRef.current) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    // Until the build has ended (done, failed, stopped), the editor's notices of its steps say "AI", not "MCP".
    const endRun = beginAiRun();
    endRunRef.current = endRun;
    const run = (runs.current += 1);
    setState({ ...INITIAL, phase: "running", prompt, photo, lastEventAt: Date.now(), run });
    // The build's end brought no balances: the account is read again, and its balance counts once that answered.
    const refreshBalances = () => {
      void latest.current.onRefresh().then((read) => {
        if (read) setState((current) => (current.run === run ? { ...current, balancesFresh: true } : current));
      });
    };
    let texts = 0;
    let visitorMovedView = false;
    const onViewTouched = (event: Event) => {
      if (event.target instanceof Element && event.target.matches(".workplane-stage canvas")) visitorMovedView = true;
    };
    document.addEventListener("pointerdown", onViewTouched, { capture: true, passive: true });
    document.addEventListener("wheel", onViewTouched, { capture: true, passive: true });
    const unwatch = () => {
      document.removeEventListener("pointerdown", onViewTouched, { capture: true });
      document.removeEventListener("wheel", onViewTouched, { capture: true });
      if (stopWatchingView.current === unwatch) stopWatchingView.current = null;
    };
    stopWatchingView.current = unwatch;
    void runBuild({
      prompt,
      photo,
      locale: lang,
      signal: controller.signal,
      onEvent: (event) => {
        if (event.type === "turn") {
          const said = event.text.trim();
          setState((current) => ({ ...current, lastEventAt: Date.now(), entries: said ? [...current.entries, { key: `text-${(texts += 1)}`, kind: "text", text: said }] : current.entries }));
        } else if (event.type === "step" && event.phase === "start") {
          setState((current) => ({ ...current, lastEventAt: Date.now(), entries: [...current.entries, { key: event.call.id, kind: "step", call: event.call }] }));
        } else if (event.type === "step") {
          setState((current) => ({
            ...current,
            lastEventAt: Date.now(),
            entries: current.entries.map((entry) => (entry.kind === "step" && entry.key === event.call.id ? { ...entry, result: event.result } : entry)),
          }));
          // No selection handles over the model, and the model stays in view unless the visitor took the camera.
          if (event.result.ok && event.result.mutated) {
            window.dispatchEvent(new Event(CLEAR_SELECTION_EVENT));
            if (!visitorMovedView) window.dispatchEvent(new Event(FIT_VIEW_EVENT));
          }
        } else if (event.type === "done") {
          window.dispatchEvent(new Event(CLEAR_SELECTION_EVENT));
          setState((current) => {
            const last = current.entries[current.entries.length - 1];
            // The final reply is the summary, not one more line of the list.
            const entries = last?.kind === "text" && last.text === event.text.trim() ? current.entries.slice(0, -1) : current.entries;
            return { ...current, entries, phase: "done", summary: event.text.trim(), status: event.status, charged: event.charged, balancesFresh: Boolean(event.balances) };
          });
          if (event.balances) latest.current.onBalances(event.balances);
          else refreshBalances();
        } else {
          window.dispatchEvent(new Event(CLEAR_SELECTION_EVENT));
          const active = event.activeBuildId ? { id: event.activeBuildId, stopping: false, stopped: false, error: null } : null;
          // What a failed build cost is the server's answer to its finish; without one, nothing is said about it.
          setState((current) => ({
            ...current, phase: "error", errorCode: event.code, active, charged: event.charged ?? false, costKnown: event.charged !== undefined, balancesFresh: Boolean(event.balances),
          }));
          if (event.code === "unauthorized") latest.current.onSignedOut();
          else if (event.balances) latest.current.onBalances(event.balances);
          else refreshBalances();
        }
      },
    }).finally(() => {
      endRun();
      unwatch();
      if (controllerRef.current === controller) controllerRef.current = null;
    });
  }, [lang]);

  const stop = useCallback(() => {
    if (!controllerRef.current) return;
    controllerRef.current.abort();
    setState((current) => ({ ...current, stopped: true }));
  }, []);

  /** Stop it: finishes the open build that refused the start, and says what it cost, as the server answers. */
  const stopActive = useCallback(async () => {
    const id = stateRef.current.active?.id;
    if (!id) return;
    setState((current) => (current.active ? { ...current, active: { ...current.active, stopping: true, error: null } } : current));
    try {
      const finished = await finishBuild(id, "cancelled");
      setState((current) => (current.active ? { ...current, active: { ...current.active, stopping: false, stopped: true }, charged: finished.charged, costKnown: true, balancesFresh: true } : current));
      latest.current.onBalances(finished.balances);
    } catch (error) {
      const code = errorCode(error);
      setState((current) => (current.active ? { ...current, active: { ...current.active, stopping: false, error: code } } : current));
      if (code === "unauthorized") latest.current.onSignedOut();
    }
  }, []);

  /** Starts the same description again, once the open build is stopped (the button names the price). */
  const restart = useCallback(() => {
    const { prompt, photo } = stateRef.current;
    if (prompt) start(prompt, photo);
  }, [start]);

  const reset = useCallback(() => {
    if (controllerRef.current) return;
    setState(INITIAL);
  }, []);

  /**
   * The editor's print check of the whole design, once the build is over (commands run one after the other). The ids
   * are every object's: without them the check takes the selection, and a build leaves its last shape selected (often
   * a hole, which is "nothing to check"). The answer belongs to the build it was asked for: once another build has
   * started (or the conversation was cleared), it is dropped.
   */
  const checkPrint = useCallback(async () => {
    const { run } = stateRef.current;
    const check = (next: BuildState["check"]) => setState((current) => (current.run === run ? { ...current, check: next } : current));
    check({ running: true, answer: null, error: null });
    try {
      const runtime = await loadRuntime().catch(() => null);
      const listed = (await runEditorCommand("list_objects", {}, { timeoutMs: runtime?.timeouts.list_objects ?? LIST_TIMEOUT_MS })) as { objects?: { id?: unknown }[] } | null;
      const ids = (listed?.objects ?? []).map((object) => object.id).filter((id): id is string => typeof id === "string");
      const answer = await runEditorCommand("check_print", ids.length ? { ids } : {}, { timeoutMs: runtime?.timeouts.check_print ?? CHECK_TIMEOUT_MS });
      check({ running: false, answer, error: null });
    } catch (error) {
      check({ running: false, answer: null, error: error instanceof Error ? localizedError(error.message) : String(error) });
    }
  }, []);

  /** Whether a build is in flight now (not as of the last render): a second click in the same moment starts nothing. */
  const busy = useCallback(() => controllerRef.current !== null, []);

  return { state, start, stop, stopActive, restart, reset, checkPrint, busy };
}

export function ForkAiBuildView({ lang, state, price, left, onStopActive, onRestart, onCheckPrint, onOrderPrint, onDownload, onBack, orderRef }: {
  lang: AiLang;
  state: BuildState;
  /** The price of a build, for "Used N credits" and the button that starts it again. */
  price: number | null;
  /**
   * The credits left after the build, for the result card: null until the balance is the one after it (the build's end
   * brought it, or the account was read again), so the card never names the balance from before the build as left.
   */
  left: number | null;
  onStopActive: () => void;
  onRestart: () => void;
  onCheckPrint: () => void;
  onOrderPrint: () => void;
  onDownload: () => void;
  onBack: () => void;
  /** The result card's Order a print, where the focus goes when a build ends well. */
  orderRef?: React.Ref<HTMLButtonElement>;
}) {
  const text = aiText(lang);
  const spent = price !== null ? credits(price, lang) : "";
  // Stop it gives way to the restart (or to Back without a price): the focus it held goes there, so it never falls to
  // the page, unless the visitor has gone on to work elsewhere.
  const cardRef = useRef<HTMLDivElement>(null);
  const restartRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const activeStopped = state.active?.stopped === true;
  useEffect(() => {
    if (!activeStopped) return;
    const focused = document.activeElement;
    if (focused && focused !== document.body && !cardRef.current?.contains(focused)) return;
    (restartRef.current ?? backRef.current)?.focus();
  }, [activeStopped]);
  return (
    <div className="fork-ai-build">
      {/* Keyed by the build: each one starts with its earlier steps folded. */}
      <ForkAiBuildStream key={state.run} lang={lang} state={state} />
      {state.phase === "done" ? (
        <ForkAiResultCard lang={lang} state={state} price={price} left={left} actions={{ onOrderPrint, onDownload, onCheckPrint }} orderRef={orderRef} />
      ) : null}
      {state.phase === "error" && state.active ? (
        <div ref={cardRef} className={state.active.stopped ? "fork-ai-card" : "fork-ai-error"}>
          <p className={state.active.stopped ? "fork-ai-cost" : undefined}>{state.active.stopped ? costLine(state, price, null, lang, true) : text.activeBuild}</p>
          {state.active.stopping ? <AiBusy>{text.stoppingActive}</AiBusy> : null}
          {state.active.error ? <p className="fork-ai-error-text">{errorInfo(state.active.error, lang).text}</p> : null}
          <div className="fork-ai-row">
            {state.active.stopped
              ? price !== null ? <button ref={restartRef} className="icon-tag-ok" type="button" onClick={onRestart}>{`${text.confirm.cad} · ${spent}`}</button> : null
              : (
                // While it stops it stays focusable (aria-disabled, not disabled, which would drop the focus to the page).
                <button type="button" aria-disabled={state.active.stopping || undefined} onClick={() => { if (!state.active?.stopping) onStopActive(); }}>
                  {text.stopActive}
                </button>
              )}
            <button ref={backRef} type="button" onClick={onBack}>{text.back}</button>
          </div>
        </div>
      ) : state.phase === "error" && state.errorCode ? (
        <AiErrorNotice code={state.errorCode} lang={lang}>
          <button type="button" onClick={onBack}>{text.back}</button>
        </AiErrorNotice>
      ) : null}
      {state.phase === "error" && !state.active && state.costKnown ? <p className="fork-ai-cost">{costLine(state, price, null, lang, false)}</p> : null}
    </div>
  );
}

/**
 * The dock's footer while Claude builds: a quiet Stop, and that every step can be undone. Pressed, it says it stops
 * after this step and does nothing more; it stays focusable (aria-disabled, not disabled), so the focus it holds stays
 * in the dock and Escape still reaches it.
 */
export function ForkAiBuildStop({ lang, stopped, onStop, buttonRef }: { lang: AiLang; stopped: boolean; onStop: () => void; buttonRef?: React.Ref<HTMLButtonElement> }) {
  const text = aiText(lang);
  return (
    <div className="fork-ai-runbar">
      <button
        ref={buttonRef}
        className="fork-ai-stop"
        type="button"
        aria-disabled={stopped || undefined}
        onClick={() => {
          if (!stopped) onStop();
        }}
      >
        {stopped ? text.stopping : text.stop}
      </button>
      <p className="fork-ai-note">{text.undoNote}</p>
    </div>
  );
}
