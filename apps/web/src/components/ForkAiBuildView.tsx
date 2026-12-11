"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AiBusy, AiErrorNotice, errorCode } from "@/components/ForkAiCommon";
import { runBuild } from "@/lib/forkAiAgent";
import { finishBuild, type BuildBalances } from "@/lib/forkAiClient";
import { loadRuntime } from "@/lib/forkAiRuntime";
import { aiText, credits, describeStep, errorInfo, printCheckLines, type AiLang } from "@/lib/forkAiStrings";
import type { ToolCall, ToolOutcome } from "@/lib/forkAiTools";
import { runEditorCommand } from "@/lib/forkEditorCommands";
import { localizedError } from "@/lib/userErrors";

/**
 * 3DnaKlik fork: an editable part built by Claude in the open design (lib/forkAiAgent.ts runs it). The state lives in
 * the panel's host, so closing the panel leaves the build running; the view lists every step in plain words, keeps
 * Stop in sight, and ends with the summary, the last picture, what it cost and the way to the print.
 */

type Entry = { key: string; kind: "text"; text: string } | { key: string; kind: "step"; call: ToolCall; result?: ToolOutcome };

export type BuildState = {
  phase: "idle" | "running" | "done" | "error";
  entries: Entry[];
  summary: string;
  /** The last capture_image of the build, as a data URL. */
  picture: string | null;
  status: "done" | "cancelled" | "failed" | null;
  charged: boolean;
  /** A failed build's charge is known: the server answered its finish (the charging rule applies to failures too). */
  costKnown: boolean;
  stopped: boolean;
  errorCode: string | null;
  /** The description the build was started with, for starting it again. */
  prompt: string;
  /**
   * The start was refused because a build of the user's is still open (its start answer was lost, a tab was closed):
   * its id, and Stop it's progress, its error, and whether it is stopped (ruling 21).
   */
  active: { id: string; stopping: boolean; stopped: boolean; error: string | null } | null;
  check: { running: boolean; answer: unknown; error: string | null };
};

const INITIAL: BuildState = {
  phase: "idle",
  entries: [],
  summary: "",
  picture: null,
  status: null,
  charged: false,
  costKnown: false,
  stopped: false,
  errorCode: null,
  prompt: "",
  active: null,
  check: { running: false, answer: null, error: null },
};

const CHECK_TIMEOUT_MS = 180_000;
const LIST_TIMEOUT_MS = 15_000;

export function useAiBuild({ lang, onBalances, onRefresh, onSignedOut }: {
  lang: AiLang;
  onBalances: (balances: BuildBalances) => void;
  onRefresh: () => void;
  onSignedOut: () => void;
}) {
  const [state, setState] = useState<BuildState>(INITIAL);
  const stateRef = useRef(state);
  stateRef.current = state;
  const controllerRef = useRef<AbortController | null>(null);
  // The callbacks of the latest render, for events that arrive later.
  const latest = useRef({ onBalances, onRefresh, onSignedOut });
  latest.current = { onBalances, onRefresh, onSignedOut };
  useEffect(() => () => controllerRef.current?.abort(), []);

  const start = useCallback((prompt: string) => {
    // One build at a time: a second start while one runs does nothing.
    if (controllerRef.current) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    setState({ ...INITIAL, phase: "running", prompt });
    let texts = 0;
    void runBuild({
      prompt,
      locale: lang,
      signal: controller.signal,
      onEvent: (event) => {
        if (event.type === "turn") {
          if (event.text.trim()) setState((current) => ({ ...current, entries: [...current.entries, { key: `text-${(texts += 1)}`, kind: "text", text: event.text.trim() }] }));
        } else if (event.type === "step" && event.phase === "start") {
          setState((current) => ({ ...current, entries: [...current.entries, { key: event.call.id, kind: "step", call: event.call }] }));
        } else if (event.type === "step") {
          const image = event.result.image;
          setState((current) => ({
            ...current,
            entries: current.entries.map((entry) => (entry.kind === "step" && entry.key === event.call.id ? { ...entry, result: event.result } : entry)),
            picture: image ? `data:${image.mediaType};base64,${image.data}` : current.picture,
          }));
        } else if (event.type === "done") {
          setState((current) => {
            const last = current.entries[current.entries.length - 1];
            // The final reply is the summary, not one more line of the list.
            const entries = last?.kind === "text" && last.text === event.text.trim() ? current.entries.slice(0, -1) : current.entries;
            return { ...current, entries, phase: "done", summary: event.text.trim(), status: event.status, charged: event.charged };
          });
          if (event.balances) latest.current.onBalances(event.balances);
          else latest.current.onRefresh();
        } else {
          const active = event.activeBuildId ? { id: event.activeBuildId, stopping: false, stopped: false, error: null } : null;
          // What a failed build cost is the server's answer to its finish; without one, nothing is said about it.
          setState((current) => ({ ...current, phase: "error", errorCode: event.code, active, charged: event.charged ?? false, costKnown: event.charged !== undefined }));
          if (event.code === "unauthorized") latest.current.onSignedOut();
          else if (event.balances) latest.current.onBalances(event.balances);
          else latest.current.onRefresh();
        }
      },
    }).finally(() => {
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
      setState((current) => (current.active ? { ...current, active: { ...current.active, stopping: false, stopped: true }, charged: finished.charged, costKnown: true } : current));
      latest.current.onBalances(finished.balances);
    } catch (error) {
      const code = errorCode(error);
      setState((current) => (current.active ? { ...current, active: { ...current.active, stopping: false, error: code } } : current));
      if (code === "unauthorized") latest.current.onSignedOut();
    }
  }, []);

  /** Starts the same description again, once the open build is stopped (the button names the price). */
  const restart = useCallback(() => {
    const { prompt } = stateRef.current;
    if (prompt) start(prompt);
  }, [start]);

  const reset = useCallback(() => {
    if (controllerRef.current) return;
    setState(INITIAL);
  }, []);

  /**
   * The editor's print check of the whole design, once the build is over (commands run one after the other). The ids
   * are every object's: without them the check takes the selection, and a build leaves its last shape selected (often
   * a hole, which is "nothing to check").
   */
  const checkPrint = useCallback(async () => {
    setState((current) => ({ ...current, check: { running: true, answer: null, error: null } }));
    try {
      const runtime = await loadRuntime().catch(() => null);
      const listed = (await runEditorCommand("list_objects", {}, { timeoutMs: runtime?.timeouts.list_objects ?? LIST_TIMEOUT_MS })) as { objects?: { id?: unknown }[] } | null;
      const ids = (listed?.objects ?? []).map((object) => object.id).filter((id): id is string => typeof id === "string");
      const answer = await runEditorCommand("check_print", ids.length ? { ids } : {}, { timeoutMs: runtime?.timeouts.check_print ?? CHECK_TIMEOUT_MS });
      setState((current) => ({ ...current, check: { running: false, answer, error: null } }));
    } catch (error) {
      setState((current) => ({ ...current, check: { running: false, answer: null, error: error instanceof Error ? localizedError(error.message) : String(error) } }));
    }
  }, []);

  return { state, start, stop, stopActive, restart, reset, checkPrint };
}

/** Consecutive steps that read the same (Claude looks at the design several times) are one line with a count. */
function lines(entries: Entry[], lang: AiLang) {
  const out: { key: string; kind: "text" | "running" | "ok" | "failed"; text: string; count: number }[] = [];
  for (const entry of entries) {
    if (entry.kind === "text") {
      out.push({ key: entry.key, kind: "text", text: entry.text, count: 1 });
      continue;
    }
    const kind = !entry.result ? "running" : entry.result.ok ? "ok" : "failed";
    const text = describeStep(entry.call, entry.result, lang);
    const previous = out[out.length - 1];
    if (previous && previous.kind === kind && kind === "ok" && previous.text === text) previous.count += 1;
    else out.push({ key: entry.key, kind, text, count: 1 });
  }
  return out;
}

export function ForkAiBuildView({ lang, state, price, onStop, onStopActive, onRestart, onCheckPrint, onOrderPrint, onNewRequest, onBack }: {
  lang: AiLang;
  state: BuildState;
  /** The price of a build, for "Used N credits" and the button that starts it again. */
  price: number | null;
  onStop: () => void;
  onStopActive: () => void;
  onRestart: () => void;
  onCheckPrint: () => void;
  onOrderPrint: () => void;
  onNewRequest: () => void;
  onBack: () => void;
}) {
  const text = aiText(lang);
  const running = state.phase === "running";
  const list = lines(state.entries, lang);
  const spent = price !== null ? credits(price, lang) : "";
  // What it cost, as the server's `charged` says (the price only names the amount).
  const costLine = (stopped: boolean) => {
    if (!state.charged) return stopped ? text.stoppedNone : text.noneUsed;
    if (!spent) return stopped ? text.stoppedCharged : text.charged;
    return stopped ? text.stoppedUsed(spent) : text.used(spent);
  };
  const cost = costLine(state.stopped);
  const lastIsRunning = list[list.length - 1]?.kind === "running";
  return (
    <div className="fork-ai-build">
      <h3 className="fork-ai-heading">{text.building}</h3>
      <ol className="fork-ai-steps" aria-label={text.steps} aria-live="polite">
        {list.map((line) => (
          <li key={line.key} className={`fork-ai-step fork-ai-step-${line.kind}`}>
            {line.kind === "text" ? null : <span className="fork-ai-dot" aria-hidden="true" />}
            <span>
              {line.text}
              {line.count > 1 ? <span className="fork-ai-muted"> ×{line.count}</span> : null}
            </span>
          </li>
        ))}
      </ol>
      {running && !lastIsRunning ? <AiBusy>{state.stopped ? text.stopping : text.waiting}</AiBusy> : null}
      {running ? (
        <>
          <button className="fork-ai-stop" type="button" onClick={onStop} disabled={state.stopped}>
            {state.stopped ? text.stopping : text.stop}
          </button>
          <p className="fork-ai-note">{text.undoNote}</p>
        </>
      ) : null}
      {state.phase === "done" ? (
        <div className="fork-ai-result">
          {state.summary ? <p className="fork-ai-summary">{state.summary}</p> : null}
          {!state.summary && state.status === "failed" ? <p className="fork-ai-summary">{text.failedBuild}</p> : null}
          {state.picture ? <img className="fork-ai-picture" src={state.picture} alt={text.picture} /> : null}
          <p className="fork-ai-cost">{cost}</p>
          <p className="fork-ai-note">{text.undoNote}</p>
          {state.check.running ? <AiBusy>{text.checking}</AiBusy> : null}
          {state.check.answer ? (
            <ul className="fork-ai-check" aria-label={text.checkPrint}>
              {printCheckLines(state.check.answer, lang).map((line) => <li key={line}>{line}</li>)}
            </ul>
          ) : null}
          {state.check.error ? <p className="fork-ai-error-text" role="alert">{state.check.error}</p> : null}
          <div className="fork-ai-actions">
            <button type="button" onClick={onCheckPrint} disabled={state.check.running}>{text.checkPrint}</button>
            <button className="icon-tag-ok" type="button" onClick={onOrderPrint}>{text.orderPrint}</button>
            <button type="button" onClick={onNewRequest}>{text.newRequest}</button>
          </div>
        </div>
      ) : null}
      {state.phase === "error" && state.active ? (
        <div className={state.active.stopped ? "fork-ai-result" : "fork-ai-error"} role={state.active.stopped ? "status" : "alert"}>
          <p className={state.active.stopped ? "fork-ai-cost" : undefined}>{state.active.stopped ? costLine(true) : text.activeBuild}</p>
          {state.active.stopping ? <AiBusy>{text.stoppingActive}</AiBusy> : null}
          {state.active.error ? <p className="fork-ai-error-text">{errorInfo(state.active.error, lang).text}</p> : null}
          <div className="fork-ai-row">
            {state.active.stopped
              ? price !== null ? <button className="icon-tag-ok" type="button" onClick={onRestart}>{`${text.confirm.cad} · ${spent}`}</button> : null
              : <button type="button" onClick={onStopActive} disabled={state.active.stopping}>{text.stopActive}</button>}
            <button type="button" onClick={onBack}>{text.back}</button>
          </div>
        </div>
      ) : state.phase === "error" && state.errorCode ? (
        <AiErrorNotice code={state.errorCode} lang={lang}>
          <button type="button" onClick={onBack}>{text.back}</button>
        </AiErrorNotice>
      ) : null}
      {state.phase === "error" && !state.active && state.costKnown ? <p className="fork-ai-cost">{costLine(false)}</p> : null}
    </div>
  );
}
