"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AiBusy, AiErrorNotice, BuyCreditsLink, errorCode } from "@/components/ForkAiCommon";
import type { Session } from "@/lib/forkAccount";
import { affordable } from "@/lib/forkAiChoices";
import { createGeneration, downloadGenerationFile, pollGeneration, printGeneration, uploadPhoto, type BuildBalances, type GenerationLike } from "@/lib/forkAiClient";
import { createdGeneration, importGeneration, openPendingTab, quoteHref } from "@/lib/forkAiMesh";
import { aiText, credits, errorInfo, type AiLang } from "@/lib/forkAiStrings";
import { runEditorCommand } from "@/lib/forkEditorCommands";
import { localizedError } from "@/lib/userErrors";

/**
 * 3DnaKlik fork: a mesh by Meshy, from a description or a photo, into the open design. A description makes a preview
 * first, which lands in the design to be looked at; then Meshy adds detail and colour (the refined model replaces the
 * preview), or the preview is kept. A photo is made into a model in one go. Every spend is a click that names its
 * price; a failed generation is refunded by the backend.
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
  /** A generation that failed (its errorCode), a refused call (its code), or a failed import (its message). */
  failure: { kind: "made" | "call" | "import"; detail: string } | null;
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
  failure: null,
  order: { busy: false, url: null, code: null },
};

class MadeFailure extends Error {}
class ImportFailure extends Error {}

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
  useEffect(() => () => controllerRef.current?.abort(), []);

  const patch = useCallback((next: Partial<MeshState>) => setState((current) => ({ ...current, ...next })), []);

  /** Imports a finished generation and moves on from it: the preview to its choice, anything else to done. */
  const land = useCallback(async (generation: GenerationLike) => {
    const { step, source, previewBodies } = stateRef.current;
    patch({ phase: "importing", pending: null, failure: null });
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

  /** Runs one Meshy job from its create to the design; whatever goes wrong ends in the error phase. */
  const run = useCallback((create: () => Promise<unknown>) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const { signal } = controller;
    void (async () => {
      try {
        const { generation, balances } = createdGeneration(await create());
        if (balances) latest.current.onBalances(balances);
        patch({ phase: "making", progress: null, queued: generation.status !== "running" });
        const final = generation.status === "done"
          ? generation
          : await pollGeneration(generation.id, (current) => {
            const progress = typeof current.progress === "number" ? Math.max(0, Math.min(100, Math.round(current.progress))) : null;
            patch({ progress, queued: current.status === "queued" });
          }, signal);
        if (final.status !== "done") throw new MadeFailure(typeof final.errorCode === "string" && final.errorCode ? final.errorCode : final.status);
        await land(final);
      } catch (error) {
        if (signal.aborted || (error instanceof Error && error.name === "AbortError")) return;
        // A refine that did not happen leaves the preview and its choice in place.
        const phase = stateRef.current.step === "refine" && !(error instanceof ImportFailure) ? "preview" : "error";
        if (error instanceof MadeFailure) {
          patch({ phase, failure: { kind: "made", detail: error.message } });
          latest.current.onRefresh();
        } else if (error instanceof ImportFailure) {
          patch({ phase, failure: { kind: "import", detail: error.message } });
        } else {
          const code = errorCode(error);
          patch({ phase, failure: { kind: "call", detail: code } });
          if (code === "unauthorized") latest.current.onSignedOut();
        }
      } finally {
        if (controllerRef.current === controller) controllerRef.current = null;
      }
    })();
  }, [land, patch]);

  const startPreview = useCallback((prompt: string) => {
    setState({ ...INITIAL, phase: "starting", step: "preview", source: prompt, prompt });
    stateRef.current = { ...INITIAL, step: "preview", source: prompt, prompt };
    run(() => createGeneration({ engine: "meshy", mode: "text_preview", prompt }));
  }, [run]);

  const refine = useCallback(() => {
    const { previewId, prompt } = stateRef.current;
    if (!previewId) return;
    patch({ phase: "starting", step: "refine", failure: null });
    stateRef.current = { ...stateRef.current, step: "refine" };
    run(() => createGeneration({ engine: "meshy", mode: "text_refine", parentId: previewId, prompt }));
  }, [patch, run]);

  const keepPreview = useCallback(() => patch({ phase: "done" }), [patch]);

  const startPhoto = useCallback((file: File, prompt: string) => {
    const source = file.name || "photo";
    setState({ ...INITIAL, phase: "starting", step: "photo", source, prompt });
    stateRef.current = { ...INITIAL, step: "photo", source, prompt };
    const fields: Record<string, string> = { engine: "meshy", mode: "image_to_3d" };
    if (prompt) fields.prompt = prompt;
    run(() => uploadPhoto(file, fields));
  }, [run]);

  /** Try again after a failed import: the same finished generation, no new spend. */
  const retryImport = useCallback(() => {
    const { pending } = stateRef.current;
    if (!pending) return;
    run(async () => ({ generation: pending }));
  }, [run]);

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
    setState(INITIAL);
  }, []);

  return { state, startPreview, refine, keepPreview, startPhoto, retryImport, orderPrint, reset };
}

/** A generation that failed: the sentence of its code where there is one, else the code; always the refund. */
function madeFailure(code: string, lang: AiLang): string {
  const text = aiText(lang);
  const info = errorInfo(code, lang);
  return `${info.known ? info.text : text.meshFailed(code)} ${text.refunded}`;
}

export function ForkAiMeshView({ lang, state, session, refinePrice, onRefine, onKeep, onRetryImport, onOrderPrint, onNewRequest, onBack }: {
  lang: AiLang;
  state: MeshState;
  session: Session;
  refinePrice: number | null;
  onRefine: () => void;
  onKeep: () => void;
  onRetryImport: () => void;
  onOrderPrint: () => void;
  onNewRequest: () => void;
  onBack: () => void;
}) {
  const text = aiText(lang);
  const working = state.phase === "starting" || state.phase === "making" || state.phase === "importing";
  const canRefine = refinePrice !== null && affordable(session.balances, refinePrice, true);
  const progressText = state.phase === "making" && !state.queued && state.progress !== null ? text.making(state.progress) : text.queued;
  return (
    <div className="fork-ai-mesh">
      {state.prompt ? <p className="fork-ai-quote">“{state.prompt}”</p> : null}
      <div className="fork-ai-live" aria-live="polite">
        {state.phase === "starting" || state.phase === "making" ? <AiBusy>{progressText}</AiBusy> : null}
        {state.phase === "importing" ? <AiBusy>{text.importing}</AiBusy> : null}
        {state.phase === "preview" ? <p className="fork-ai-summary">{text.previewReady}</p> : null}
        {state.phase === "done" ? <p className="fork-ai-summary">{text.meshDone}</p> : null}
      </div>
      {state.phase === "making" ? (
        <div className="fork-ai-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={state.progress ?? 0} aria-label={progressText}>
          <span style={{ width: `${state.progress ?? 0}%` }} />
        </div>
      ) : null}
      {working ? null : state.phase === "preview" || state.phase === "done" ? <p className="fork-ai-note">{text.undoNote}</p> : null}
      {state.phase === "preview" ? (
        <div className="fork-ai-actions">
          <button className="icon-tag-ok" type="button" onClick={onRefine} disabled={!canRefine}>
            {refinePrice !== null ? `${text.refine} · ${credits(refinePrice, lang)}` : text.refine}
          </button>
          <button type="button" onClick={onKeep}>{text.useThis}</button>
          {refinePrice !== null && !canRefine ? (
            <p className="fork-ai-note">
              {text.notEnough}. {text.meshPaidOnly} <BuyCreditsLink lang={lang} />
            </p>
          ) : null}
        </div>
      ) : null}
      {state.phase === "done" ? (
        <>
          <div className="fork-ai-actions">
            <button className="icon-tag-ok" type="button" onClick={onOrderPrint} disabled={state.order.busy}>{text.orderPrint}</button>
            <button type="button" onClick={onNewRequest}>{text.newRequest}</button>
          </div>
          {state.order.url ? (
            <p className="fork-ai-note">
              {text.tabBlocked}{" "}
              <a className="fork-ai-link" href={state.order.url} target="_blank" rel="noopener">{text.openQuote}</a>
            </p>
          ) : null}
          {state.order.code ? <AiErrorNotice code={state.order.code} lang={lang} onRetry={onOrderPrint} /> : null}
        </>
      ) : null}
      {(state.phase === "error" || state.phase === "preview") && state.failure ? (
        state.failure.kind === "call" ? (
          <AiErrorNotice code={state.failure.detail} lang={lang}>
            {state.phase === "error" ? <button type="button" onClick={onBack}>{text.back}</button> : null}
          </AiErrorNotice>
        ) : (
          <div className="fork-ai-error" role="alert">
            <p>{state.failure.kind === "import" ? text.importFailed(state.failure.detail) : madeFailure(state.failure.detail, lang)}</p>
            <div className="fork-ai-row">
              {state.failure.kind === "import" ? <button type="button" onClick={onRetryImport}>{text.tryAgain}</button> : null}
              {state.phase === "error" ? <button type="button" onClick={onNewRequest}>{text.newRequest}</button> : null}
            </div>
          </div>
        )
      ) : null}
    </div>
  );
}
