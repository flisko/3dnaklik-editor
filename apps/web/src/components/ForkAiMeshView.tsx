"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AiBusy, AiErrorNotice, BuyCreditsLink, errorCode } from "@/components/ForkAiCommon";
import type { Session } from "@/lib/forkAccount";
import { affordable } from "@/lib/forkAiChoices";
import { createGeneration, downloadGenerationFile, pollGeneration, printGeneration, uploadPhoto, type BuildBalances, type GenerationLike } from "@/lib/forkAiClient";
import { createdGeneration, importGeneration, openPendingTab, quoteHref } from "@/lib/forkAiMesh";
import { beginAiRun } from "@/lib/forkAiRunFlag";
import { aiText, credits, errorInfo, type AiLang } from "@/lib/forkAiStrings";
import { runEditorCommand } from "@/lib/forkEditorCommands";
import { localizedError } from "@/lib/userErrors";

/**
 * 3DnaKlik fork: a mesh by Meshy, from a description or a photo, into the open design. A description makes a preview
 * first, which lands in the design to be looked at; then Meshy adds detail (the refined model replaces the preview), or
 * the preview is kept. The editor imports the shape only: the coloured refine stays in AI Studio on 3dnaklik.si, as the
 * panel says (ruling 25). A photo is made into a model in one go. Every spend is a click that names its price; a failed
 * generation is refunded by the backend.
 */

/** Which Meshy job runs: the preview of a description, its refine, or a photo. */
type Step = "preview" | "refine" | "photo";

export type MeshState = {
  phase: "idle" | "starting" | "making" | "importing" | "preview" | "done" | "error";
  step: Step;
  /** What the result is named after: the description, or the photo's file name. */
  source: string;
  prompt: string;
  progress: number | null;
  queued: boolean;
  /** The finished preview and the bodies it brought into the design (removed once the refined model is in). */
  previewId: string | null;
  previewBodies: string[];
  /** The generation whose model is in the design: what "Order a print" pins. */
  resultId: string | null;
  /** A finished generation that could not be imported: Try again imports it, without a new spend. */
  pending: GenerationLike | null;
  /**
   * The generation created and paid for, until its model is in the design: kept from the moment the create answers, so
   * a lost connection while it is made does not lose it (Try again follows it again, without a new create).
   */
  runningId: string | null;
  /**
   * What went wrong: a generation that ended failed or cancelled (its errorCode; refunded), a create that was refused
   * (its code; nothing spent), the connection lost while following a paid generation (its code), or a failed import
   * (its message).
   */
  failure: { kind: "made" | "call" | "poll" | "import"; detail: string } | null;
  order: { busy: boolean; url: string | null; code: string | null };
};

const INITIAL: MeshState = {
  phase: "idle",
  step: "preview",
  source: "",
  prompt: "",
  progress: null,
  queued: true,
  previewId: null,
  previewBodies: [],
  resultId: null,
  pending: null,
  runningId: null,
  failure: null,
  order: { busy: false, url: null, code: null },
};

class MadeFailure extends Error {}
class ImportFailure extends Error {}
/** Following a created (paid) generation failed: the connection, the session; the generation itself goes on. */
class PollFailure extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

const FINISHED = ["done", "failed", "cancelled"];

/** A Meshy job is under way: being created, made, or brought into the design. */
export function meshWorking(phase: MeshState["phase"]): boolean {
  return phase === "starting" || phase === "making" || phase === "importing";
}

export function useAiMesh({ onBalances, onRefresh, onSignedOut }: {
  onBalances: (balances: BuildBalances) => void;
  onRefresh: () => void;
  onSignedOut: () => void;
}) {
  const [state, setState] = useState<MeshState>(INITIAL);
  const stateRef = useRef(state);
  stateRef.current = state;
  const controllerRef = useRef<AbortController | null>(null);
  const latest = useRef({ onBalances, onRefresh, onSignedOut });
  latest.current = { onBalances, onRefresh, onSignedOut };
  /** Ends the job's run (lib/forkAiRunFlag.ts); a dock that goes away ends it without waiting for the job's end. */
  const endRunRef = useRef<(() => void) | null>(null);
  useEffect(() => () => {
    controllerRef.current?.abort();
    endRunRef.current?.();
  }, []);

  const patch = useCallback((next: Partial<MeshState>) => setState((current) => ({ ...current, ...next })), []);

  /** Imports a finished generation and moves on from it: the preview to its choice, anything else to done. */
  const land = useCallback(async (generation: GenerationLike) => {
    const { step, source, previewBodies } = stateRef.current;
    patch({ phase: "importing", pending: null, failure: null, runningId: null });
    let bodies: string[];
    try {
      bodies = await importGeneration(generation, source, { download: (id, format) => downloadGenerationFile(id, format), run: runEditorCommand });
      if (bodies.length === 0) throw new Error("Nothing was imported");
    } catch (error) {
      patch({ pending: generation });
      throw new ImportFailure(error instanceof Error ? localizedError(error.message) : String(error));
    }
    if (step === "preview") {
      patch({ phase: "preview", previewId: generation.id, previewBodies: bodies, resultId: generation.id });
      return;
    }
    // The refined model replaces the preview; a preview that will not go stays (Ctrl+Z, or delete it by hand).
    if (step === "refine" && previewBodies.length) await runEditorCommand("delete_objects", { ids: previewBodies }, { timeoutMs: 15_000 }).catch(() => undefined);
    patch({ phase: "done", resultId: generation.id, previewBodies: [] });
  }, [patch]);

  /** Follows a created generation until it is finished, then brings its model into the design. */
  const follow = useCallback(async (generation: GenerationLike, signal: AbortSignal) => {
    patch({ phase: "making", progress: null, queued: generation.status !== "running", runningId: generation.id, failure: null });
    let final = generation;
    if (!FINISHED.includes(generation.status)) {
      try {
        final = await pollGeneration(generation.id, (current) => {
          const progress = typeof current.progress === "number" ? Math.max(0, Math.min(100, Math.round(current.progress))) : null;
          patch({ progress, queued: current.status === "queued" });
        }, signal);
      } catch (error) {
        if (signal.aborted || (error instanceof Error && error.name === "AbortError")) throw error;
        throw new PollFailure(errorCode(error));
      }
    }
    if (final.status !== "done") throw new MadeFailure(typeof final.errorCode === "string" && final.errorCode ? final.errorCode : final.status);
    await land(final);
  }, [land, patch]);

  /** Where a job that went wrong leaves the panel, and what it offers next. */
  const fail = useCallback((error: unknown) => {
    if (error instanceof PollFailure) {
      // Paid and still being made: the id stays, and Try again follows it again. Never back to a choice that spends.
      patch({ phase: "error", failure: { kind: "poll", detail: error.code } });
      if (error.code === "unauthorized") latest.current.onSignedOut();
      return;
    }
    if (error instanceof ImportFailure) {
      patch({ phase: "error", failure: { kind: "import", detail: error.message } });
      return;
    }
    // The generation ended failed or cancelled (refunded), or its create was refused (nothing spent): nothing runs any
    // more. A refine that did not happen leaves the preview and its choice in place.
    const phase = stateRef.current.step === "refine" ? "preview" : "error";
    if (error instanceof MadeFailure) {
      patch({ phase, runningId: null, failure: { kind: "made", detail: error.message } });
      latest.current.onRefresh();
      return;
    }
    const code = errorCode(error);
    patch({ phase, runningId: null, failure: { kind: "call", detail: code } });
    if (code === "unauthorized") latest.current.onSignedOut();
    else latest.current.onRefresh();
  }, [patch]);

  /**
   * Runs one Meshy job: a create and what follows it, a resumed follow, or an import. One at a time: while a job is in
   * flight another one is refused (a double click, a second start), so nothing is created, and paid, twice.
   */
  const run = useCallback((job: (signal: AbortSignal) => Promise<void>): boolean => {
    if (controllerRef.current) return false;
    const controller = new AbortController();
    controllerRef.current = controller;
    const { signal } = controller;
    // Until the job is over, the editor's notices of the model coming in say "AI", not "MCP".
    const endRun = beginAiRun();
    endRunRef.current = endRun;
    void (async () => {
      try {
        await job(signal);
      } catch (error) {
        if (signal.aborted || (error instanceof Error && error.name === "AbortError")) return;
        fail(error);
      } finally {
        endRun();
        if (controllerRef.current === controller) controllerRef.current = null;
      }
    })();
    return true;
  }, [fail]);

  /** A create, then the generation it made, followed into the design. */
  const create = useCallback((make: () => Promise<unknown>) => run(async (signal) => {
    const { generation, balances } = createdGeneration(await make());
    if (balances) latest.current.onBalances(balances);
    await follow(generation, signal);
  }), [follow, run]);

  const startPreview = useCallback((prompt: string) => {
    if (controllerRef.current) return;
    const next: MeshState = { ...INITIAL, phase: "starting", step: "preview", source: prompt, prompt };
    setState(next);
    stateRef.current = next;
    create(() => createGeneration({ engine: "meshy", mode: "text_preview", prompt }));
  }, [create]);

  const refine = useCallback(() => {
    const { previewId, prompt } = stateRef.current;
    if (!previewId || controllerRef.current) return;
    patch({ phase: "starting", step: "refine", failure: null });
    stateRef.current = { ...stateRef.current, step: "refine" };
    create(() => createGeneration({ engine: "meshy", mode: "text_refine", parentId: previewId, prompt }));
  }, [create, patch]);

  const keepPreview = useCallback(() => patch({ phase: "done" }), [patch]);

  const startPhoto = useCallback((file: File, prompt: string) => {
    if (controllerRef.current) return;
    const source = file.name || "photo";
    const next: MeshState = { ...INITIAL, phase: "starting", step: "photo", source, prompt };
    setState(next);
    stateRef.current = next;
    const fields: Record<string, string> = { engine: "meshy", mode: "image_to_3d" };
    if (prompt) fields.prompt = prompt;
    create(() => uploadPhoto(file, fields));
  }, [create]);

  /** Try again after a failed import: the same finished generation, no new spend. */
  const retryImport = useCallback(() => {
    const { pending } = stateRef.current;
    if (!pending) return;
    run(() => land(pending));
  }, [land, run]);

  /** Try again after the connection was lost: follows the paid generation again, without a new create. */
  const resumePoll = useCallback(() => {
    const id = stateRef.current.runningId;
    if (!id) return;
    run((signal) => follow({ id, status: "queued" }, signal));
  }, [follow, run]);

  const orderPrint = useCallback(async () => {
    const id = stateRef.current.resultId;
    if (!id) return;
    const tab = openPendingTab(window);
    patch({ order: { busy: true, url: null, code: null } });
    try {
      const { quoteUrl } = await printGeneration(id);
      const url = quoteHref(quoteUrl);
      if (tab) tab.go(url);
      patch({ order: { busy: false, url: tab ? null : url, code: null } });
    } catch (error) {
      tab?.close();
      const code = errorCode(error);
      patch({ order: { busy: false, url: null, code } });
      if (code === "unauthorized") latest.current.onSignedOut();
    }
  }, [patch]);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    // The job given up is over for the editor's notices too, whether or not its abort is ever answered.
    endRunRef.current?.();
    setState(INITIAL);
  }, []);

  /** Whether a job is in flight now (not as of the last render): a second click in the same moment starts nothing. */
  const busy = useCallback(() => controllerRef.current !== null, []);

  return { state, startPreview, refine, keepPreview, startPhoto, retryImport, resumePoll, orderPrint, reset, busy };
}

/** The connection lost while a paid generation is made: it goes on, and Try again fetches it (no new spend). */
function pollFailure(code: string, lang: AiLang): string {
  const text = aiText(lang);
  return code === "network" ? text.pollLost : `${errorInfo(code, lang).text} ${text.pollLost}`;
}

/** A generation that failed: the sentence of its code where there is one, else the code; always the refund. */
function madeFailure(code: string, lang: AiLang): string {
  const text = aiText(lang);
  const info = errorInfo(code, lang);
  return `${info.known ? info.text : text.meshFailed(code)} ${text.refunded}`;
}

export function ForkAiMeshView({ lang, state, session, refinePrice, onRefine, onKeep, onRetryImport, onResume, onOrderPrint, onNewRequest, onBack, orderRef }: {
  lang: AiLang;
  state: MeshState;
  session: Session;
  refinePrice: number | null;
  onRefine: () => void;
  onKeep: () => void;
  onRetryImport: () => void;
  onResume: () => void;
  onOrderPrint: () => void;
  onNewRequest: () => void;
  onBack: () => void;
  /** Order a print, where the focus goes once the model is in the design (ForkAiPanel.tsx). */
  orderRef?: React.Ref<HTMLButtonElement>;
}) {
  const text = aiText(lang);
  const canRefine = refinePrice !== null && affordable(session.balances, refinePrice, true);
  const percent = state.phase === "making" && !state.queued ? state.progress : null;
  // Items of the dock's conversation, which is the one live region (ForkAiDock.tsx): none is a live region itself.
  // The percent changes on every poll: it is hidden from the conversation, and the progress bar carries it.
  return (
    <div className="fork-ai-mesh">
      {state.prompt ? <p className="fork-ai-quote">“{state.prompt}”</p> : null}
      {state.phase === "starting" || state.phase === "making" ? (
        <AiBusy>
          {percent !== null ? (
            <>
              {text.making}
              <span aria-hidden="true"> {percent} %</span>
            </>
          ) : (
            text.queued
          )}
        </AiBusy>
      ) : null}
      {state.phase === "importing" ? <AiBusy>{text.importing}</AiBusy> : null}
      {state.phase === "making" ? (
        <div className="fork-ai-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={state.progress ?? 0} aria-label={percent !== null ? text.makingBar : text.queued}>
          <span style={{ width: `${state.progress ?? 0}%` }} />
        </div>
      ) : null}
      {state.phase === "preview" ? (
        <div className="fork-ai-card">
          <p className="fork-ai-summary">{text.previewReady}</p>
          <button className="icon-tag-ok fork-ai-primary" type="button" onClick={onRefine} disabled={!canRefine}>
            {refinePrice !== null ? `${text.refine} · ${credits(refinePrice, lang)}` : text.refine}
          </button>
          <div className="fork-ai-card-row">
            <button type="button" onClick={onKeep}>{text.useThis}</button>
          </div>
          <p className="fork-ai-note">{text.refineNote}</p>
          {refinePrice !== null && !canRefine ? (
            <p className="fork-ai-note">
              {text.notEnough}. {text.meshPaidOnly} <BuyCreditsLink lang={lang} />
            </p>
          ) : null}
          <p className="fork-ai-note">{text.undoNote}</p>
        </div>
      ) : null}
      {state.phase === "done" ? (
        <div className="fork-ai-card">
          <p className="fork-ai-summary">{text.meshDone}</p>
          <button ref={orderRef} className="icon-tag-ok fork-ai-primary" type="button" onClick={onOrderPrint} disabled={state.order.busy}>{text.orderPrint}</button>
          <div className="fork-ai-card-row">
            <button type="button" onClick={onNewRequest}>{text.newRequest}</button>
          </div>
          {state.order.url ? (
            <p className="fork-ai-note">
              {text.tabBlocked}{" "}
              <a className="fork-ai-link" href={state.order.url} target="_blank" rel="noopener">{text.openQuote}</a>
            </p>
          ) : null}
          {state.order.code ? <AiErrorNotice code={state.order.code} lang={lang} onRetry={onOrderPrint} /> : null}
          <p className="fork-ai-note">{text.undoNote}</p>
        </div>
      ) : null}
      {(state.phase === "error" || state.phase === "preview") && state.failure ? (
        state.failure.kind === "call" ? (
          <AiErrorNotice code={state.failure.detail} lang={lang}>
            {state.phase === "error" ? <button type="button" onClick={onBack}>{text.back}</button> : null}
          </AiErrorNotice>
        ) : (
          <div className="fork-ai-error">
            <p>
              {state.failure.kind === "import"
                ? text.importFailed(state.failure.detail)
                : state.failure.kind === "poll"
                  ? pollFailure(state.failure.detail, lang)
                  : madeFailure(state.failure.detail, lang)}
            </p>
            <div className="fork-ai-row">
              {state.failure.kind === "import" ? <button className="icon-tag-ok" type="button" onClick={onRetryImport}>{text.tryAgain}</button> : null}
              {state.failure.kind === "poll" ? <button className="icon-tag-ok" type="button" onClick={onResume}>{text.tryAgain}</button> : null}
              {state.phase === "error" ? <button type="button" onClick={onNewRequest}>{text.newRequest}</button> : null}
            </div>
          </div>
        )
      ) : null}
    </div>
  );
}
