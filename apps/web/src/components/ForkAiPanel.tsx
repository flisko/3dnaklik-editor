"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ForkAiBuildView, useAiBuild } from "@/components/ForkAiBuildView";
import { AiBusy, AiErrorNotice, errorCode } from "@/components/ForkAiCommon";
import { ForkAiMeshView, useAiMesh } from "@/components/ForkAiMeshView";
import { ForkAiAccount, ForkAiChoiceView, ForkAiRequestView, ForkAiSignedOut } from "@/components/ForkAiRequest";
import { MovableToolPanel } from "@/components/workplane/MovableToolPanel";
import { fetchSession, watchSession, type Session } from "@/lib/forkAccount";
import { choiceCard, needsRouting, promptFor, readEngine, readPrices, storeEngine, type Choice, type Engine, type Prices } from "@/lib/forkAiChoices";
import { getPricing, routePrompt, type BuildBalances, type RouteAnswer } from "@/lib/forkAiClient";
import { OPEN_AI_EVENT, OPEN_EXPORT_EVENT } from "@/lib/forkAiConfig";
import { clearSignInStarted, markSignInStarted, takeAiResume } from "@/lib/forkAiResume";
import { aiLang, aiText } from "@/lib/forkAiStrings";
import { markEscapeHandled } from "@/lib/escapeHandled";
import { t } from "@/lib/i18n";
import { useLanguage } from "@/lib/useLanguage";
import "./forkAiPanel.css";

/**
 * 3DnaKlik fork: "Build with AI", the panel that lets a visitor signed in with their 3dnaklik.si account have Claude
 * build an editable part in the open design, or Meshy make a mesh from a description or a photo, paid in AI Studio
 * credits. LayerlingEditor mounts it only when aiPanelEnabled(); it opens on the window event "fork:open-ai" (the
 * toolbar's button, the command search) and after a sign-in started here (lib/forkAiResume.ts).
 *
 * 3dnaklik.si is contacted only once the panel is opened. Nothing is spent without a click that names its price.
 * Closing the panel keeps what runs: a build or a mesh goes on, and the panel shows it again when it is reopened.
 */

type Account =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; session: Session }
  | { status: "error"; code: string };

type Stage =
  | { kind: "request" }
  | { kind: "choose"; route: RouteAnswer | null; options: Choice[]; preselected: Choice | null }
  | { kind: "build" }
  | { kind: "mesh" };

const storage = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export function ForkAiPanel({ otherPanelOpen = false }: {
  /** One of the editor's windows of the title row (import, export, ...) is open, in the spot this panel takes. */
  otherPanelOpen?: boolean;
}) {
  const lang = aiLang(useLanguage());
  const text = aiText(lang);
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState<Account>({ status: "idle" });
  const [prices, setPrices] = useState<Prices | null>(null);
  const [pricesError, setPricesError] = useState<string | null>(null);
  const [pricesTry, setPricesTry] = useState(0);
  const [engine, setEngine] = useState<Engine>("auto");
  const [prompt, setPrompt] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [stage, setStage] = useState<Stage>({ kind: "request" });
  const [routing, setRouting] = useState(false);

  const signedOut = useCallback(() => setAccount({ status: "signedOut" }), []);
  const setBalances = useCallback((balances: BuildBalances) => {
    setAccount((current) => (current.status === "signedIn" ? { status: "signedIn", session: { ...current.session, balances } } : current));
  }, []);
  const refresh = useCallback(() => {
    void fetchSession().then(
      (session) => setAccount(session ? { status: "signedIn", session } : { status: "signedOut" }),
      () => undefined,
    );
  }, []);
  const build = useAiBuild({ lang, onBalances: setBalances, onRefresh: refresh, onSignedOut: signedOut });
  const mesh = useAiMesh({ onBalances: setBalances, onRefresh: refresh, onSignedOut: signedOut });

  // The ways in: the event, and the return from a sign-in started here. The stored engine choice.
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_AI_EVENT, show);
    setEngine(readEngine(storage()));
    if (takeAiResume(window)) setOpen(true);
    return () => window.removeEventListener(OPEN_AI_EVENT, show);
  }, []);

  // Another window opening in this spot closes the panel, as those windows close each other (what runs goes on).
  useEffect(() => {
    if (otherPanelOpen) setOpen(false);
  }, [otherPanelOpen]);

  // The first contact with 3dnaklik.si: only once the panel is open.
  const loadAccount = useCallback(async () => {
    setAccount({ status: "loading" });
    try {
      const session = await fetchSession();
      setAccount(session ? { status: "signedIn", session } : { status: "signedOut" });
    } catch (error) {
      setAccount({ status: "error", code: errorCode(error) });
    }
  }, []);
  useEffect(() => {
    if (!open) return;
    if (account.status === "idle" || account.status === "error") void loadAccount();
    // Signed out: read again quietly, in case the sign-in happened while the panel was closed.
    else if (account.status === "signedOut") refresh();
    // Only on opening: a failed load waits for Try again or the next opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Back from signing in, or from buying credits in another tab: the session is read again on focus.
  const signedIn = account.status === "signedIn" ? account.session : null;
  const known = account.status === "signedIn" || account.status === "signedOut";
  useEffect(() => {
    if (!open || !known) return;
    return watchSession((session) => setAccount(session ? { status: "signedIn", session } : { status: "signedOut" }), fetchSession, signedIn);
    // The watch starts from what is shown; it is renewed when that changes.
  }, [open, known, signedIn]);

  // Signed in: the sign-in started here is done, and the prices are read (once; again after a failure).
  const signedInNow = account.status === "signedIn";
  useEffect(() => {
    if (!signedInNow) return;
    clearSignInStarted(storage());
    if (prices || !open) return;
    let cancelled = false;
    setPricesError(null);
    getPricing().then(
      (raw) => {
        if (!cancelled) setPrices(readPrices(raw));
      },
      (error) => {
        if (cancelled) return;
        if (errorCode(error) === "unauthorized") signedOut();
        else setPricesError(errorCode(error));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [signedInNow, prices, open, signedOut, pricesTry]);

  // Escape inside the panel closes it, before the editor would take the key for its own Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      const panel = document.querySelector(".fork-ai-panel");
      if (!panel || !(event.target instanceof Node) || !panel.contains(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      markEscapeHandled(event);
      setOpen(false);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  const chooseEngine = (next: Engine) => {
    setEngine(next);
    storeEngine(storage(), next);
  };

  const proceed = async () => {
    if (needsRouting(engine, photo !== null)) {
      setRouting(true);
      let route: RouteAnswer | null = null;
      try {
        route = await routePrompt(prompt.trim(), lang);
      } catch (error) {
        // The router is a free helper and never blocks: without it both ways are offered, none chosen.
        if (errorCode(error) === "unauthorized") {
          setRouting(false);
          signedOut();
          return;
        }
      }
      setRouting(false);
      setStage({ kind: "choose", route, ...choiceCard(engine, false, route) });
      return;
    }
    setStage({ kind: "choose", route: null, ...choiceCard(engine, photo !== null) });
  };

  const route = stage.kind === "choose" ? stage.route : null;
  const prompts = { cad: promptFor("cad", prompt, route), mesh: promptFor("mesh", prompt, route) };
  const confirm = (choice: Choice) => {
    if (choice === "cad") {
      setStage({ kind: "build" });
      build.start(prompts.cad);
    } else if (choice === "mesh") {
      setStage({ kind: "mesh" });
      mesh.startPreview(prompts.mesh);
    } else if (photo) {
      setStage({ kind: "mesh" });
      const words = prompt.trim();
      mesh.startPhoto(photo, words.length >= 3 && words.length <= 400 ? words : "");
    }
  };

  const newRequest = () => {
    build.reset();
    mesh.reset();
    setPrompt("");
    setPhoto(null);
    setStage({ kind: "request" });
  };
  const back = () => {
    build.reset();
    mesh.reset();
    setStage({ kind: "request" });
  };
  const orderCadPrint = () => {
    // "Send to 3DnaKlik" lives in the export window (lib/sendBridge.ts): it opens there, in place of this panel, for
    // the whole design (LayerlingEditor clears the selection the build left).
    setOpen(false);
    window.dispatchEvent(new Event(OPEN_EXPORT_EVENT));
  };

  if (!open) return null;
  return (
    <MovableToolPanel className="top-action-panel import-action-panel icon-tag-panel fork-ai-panel" ariaLabel={text.title} focusOnOpen>
      {(handleProps) => (<>
        <header className="movable" title={t("panel.moveHint")} {...handleProps}>
          <div className="top-action-heading">
            <strong>{text.title}</strong>
          </div>
          <div className="panel-header-actions">
            <button type="button" aria-label={text.close} title={text.close} onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </div>
        </header>
        <div className="top-action-body">
          {account.status === "idle" || account.status === "loading" ? <AiBusy>{text.connecting}</AiBusy> : null}
          {account.status === "error" ? <AiErrorNotice code={account.code} lang={lang} onRetry={() => void loadAccount()} /> : null}
          {account.status === "signedOut" ? <ForkAiSignedOut lang={lang} onSignIn={() => markSignInStarted(storage())} /> : null}
          {signedIn ? (
            <>
              <ForkAiAccount lang={lang} session={signedIn} />
              {pricesError ? <AiErrorNotice code={pricesError} lang={lang} onRetry={() => setPricesTry((count) => count + 1)} /> : null}
              {stage.kind === "request" ? (
                <ForkAiRequestView
                  lang={lang}
                  engine={engine}
                  onEngine={chooseEngine}
                  prompt={prompt}
                  onPrompt={setPrompt}
                  photo={photo}
                  onPhoto={setPhoto}
                  routing={routing}
                  ready={prices !== null}
                  onContinue={() => void proceed()}
                />
              ) : null}
              {stage.kind === "choose" && prices ? (
                <ForkAiChoiceView
                  lang={lang}
                  options={stage.options}
                  preselected={stage.preselected}
                  reason={stage.route?.reason ?? ""}
                  prices={prices}
                  session={signedIn}
                  prompts={prompts}
                  photo={stage.options.includes("photo") ? photo : null}
                  onConfirm={confirm}
                  onBack={() => setStage({ kind: "request" })}
                />
              ) : null}
              {stage.kind === "build" ? (
                <ForkAiBuildView
                  lang={lang}
                  state={build.state}
                  price={prices?.build ?? null}
                  onStop={build.stop}
                  onStopActive={() => void build.stopActive()}
                  onRestart={build.restart}
                  onCheckPrint={() => void build.checkPrint()}
                  onOrderPrint={orderCadPrint}
                  onNewRequest={newRequest}
                  onBack={back}
                />
              ) : null}
              {stage.kind === "mesh" ? (
                <ForkAiMeshView
                  lang={lang}
                  state={mesh.state}
                  session={signedIn}
                  refinePrice={prices?.meshRefine ?? null}
                  onRefine={mesh.refine}
                  onKeep={mesh.keepPreview}
                  onRetryImport={mesh.retryImport}
                  onResume={mesh.resumePoll}
                  onOrderPrint={() => void mesh.orderPrint()}
                  onNewRequest={newRequest}
                  onBack={back}
                />
              ) : null}
            </>
          ) : null}
        </div>
      </>)}
    </MovableToolPanel>
  );
}
