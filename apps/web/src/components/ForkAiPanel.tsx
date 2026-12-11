"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ForkAiBuildView, useAiBuild } from "@/components/ForkAiBuildView";
import { AiBusy, AiErrorNotice, errorCode } from "@/components/ForkAiCommon";
import { ForkAiComposer, requestReady } from "@/components/ForkAiComposer";
import { ForkAiDock } from "@/components/ForkAiDock";
import { ForkAiMeshView, useAiMesh } from "@/components/ForkAiMeshView";
import { ForkAiChoiceView, PrivacyLine } from "@/components/ForkAiRequest";
import { ForkAiSignIn } from "@/components/ForkAiSignIn";
import { fetchSession, watchSession, type Session } from "@/lib/forkAccount";
import { choiceCard, needsRouting, promptFor, readEngine, readPrices, storeEngine, type Choice, type Engine, type Prices } from "@/lib/forkAiChoices";
import { getPricing, routePrompt, type BuildBalances, type RouteAnswer } from "@/lib/forkAiClient";
import { OPEN_AI_EVENT, OPEN_EXPORT_EVENT } from "@/lib/forkAiConfig";
import { aiDockStore, aiRequestOf, openAiPanel, takePendingRequest } from "@/lib/forkAiHandoff";
import { clearSignInStarted, takeAiResume } from "@/lib/forkAiResume";
import { aiLang, aiText, type AiLang } from "@/lib/forkAiStrings";
import { useLanguage } from "@/lib/useLanguage";
import "./forkAiPanel.css";

/**
 * 3DnaKlik fork: "Build with AI", a conversation docked on the right (ForkAiDock.tsx) in which a visitor signed in
 * with their 3dnaklik.si account has Claude build an editable part in the open design, or Meshy make a mesh from a
 * description or a photo, paid in AI Studio credits. LayerlingEditor mounts it only when aiPanelEnabled().
 *
 * The ways in: the window event "fork:open-ai" (the toolbar's button, the command search; with a request from the
 * front door, which is sent as if Build was pressed), a request the landing left in sessionStorage (filled in, not
 * sent), and the return of a sign-in tab of the old kind (lib/forkAiResume.ts).
 *
 * A request sent while signed out waits in the conversation through the sign-in (ForkAiSignIn.tsx), then goes to the
 * card that names its price: nothing is spent without a click that names it, and nothing starts by itself.
 * 3dnaklik.si is contacted only once the dock is open. Closing the dock keeps what runs, and the conversation.
 */

type Account =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; session: Session }
  | { status: "error"; code: string };

/** Where the sent request is: waiting (for the account, the sign-in), with the router, on its card, running. */
type Stage =
  | { kind: "none" }
  | { kind: "routing" }
  | { kind: "choose"; route: RouteAnswer | null; options: Choice[]; preselected: Choice | null }
  | { kind: "build" }
  | { kind: "mesh" };

/** The request as sent: the bubble, the card and the run read it. */
type Sent = { prompt: string; engine: Engine; photo: File | null };

const MESH_WORKING = ["starting", "making", "importing"];

const storage = (kind: "localStorage" | "sessionStorage") => {
  try {
    return window[kind];
  } catch {
    return null;
  }
};

export function ForkAiPanel({ otherPanelOpen = false }: {
  /** One of the editor's windows of the title row (import, export, ...) is open, over the dock's spot. */
  otherPanelOpen?: boolean;
}) {
  const lang = aiLang(useLanguage());
  const text = aiText(lang);
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [account, setAccount] = useState<Account>({ status: "idle" });
  const [prices, setPrices] = useState<Prices | null>(null);
  const [pricesError, setPricesError] = useState<string | null>(null);
  const [pricesTry, setPricesTry] = useState(0);
  const [engine, setEngine] = useState<Engine>("auto");
  const [draft, setDraft] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [request, setRequest] = useState<Sent | null>(null);
  const [stage, setStage] = useState<Stage>({ kind: "none" });
  /** The event brought a request: it is sent once the account is known. */
  const [autoSend, setAutoSend] = useState(false);
  const requestRef = useRef<Sent | null>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const focusComposer = useRef(false);

  const signedOut = useCallback(() => setAccount({ status: "signedOut" }), []);
  const setSession = useCallback((session: Session | null) => setAccount(session ? { status: "signedIn", session } : { status: "signedOut" }), []);
  const setBalances = useCallback((balances: BuildBalances) => {
    setAccount((current) => (current.status === "signedIn" ? { status: "signedIn", session: { ...current.session, balances } } : current));
  }, []);
  const refresh = useCallback(() => {
    void fetchSession().then(setSession, () => undefined);
  }, [setSession]);
  const build = useAiBuild({ lang, onBalances: setBalances, onRefresh: refresh, onSignedOut: signedOut });
  const mesh = useAiMesh({ onBalances: setBalances, onRefresh: refresh, onSignedOut: signedOut });
  const running = build.state.phase === "running" || MESH_WORKING.includes(mesh.state.phase);

  const chooseEngine = useCallback((next: Engine) => {
    setEngine(next);
    storeEngine(storage("localStorage"), next);
  }, []);

  // The ways in: the event (with or without a request), the landing's request, the return of an old sign-in tab.
  useEffect(() => {
    const show = (event: Event) => {
      setOpen(true);
      setCollapsed(false);
      const incoming = aiRequestOf((event as CustomEvent).detail);
      if (!incoming) return;
      setDraft(incoming.prompt);
      chooseEngine(incoming.engine);
      setPhoto(incoming.photo);
      setAutoSend(true);
    };
    window.addEventListener(OPEN_AI_EVENT, show);
    setEngine(readEngine(storage("localStorage")));
    // The landing's request is filled in, not sent: the visitor sees it and presses Build.
    const pending = takePendingRequest(storage("sessionStorage"));
    if (pending) {
      setDraft(pending.prompt);
      setEngine(pending.engine);
    }
    if (takeAiResume(window) || pending) setOpen(true);
    return () => window.removeEventListener(OPEN_AI_EVENT, show);
  }, [chooseEngine]);

  // Another window opening in this spot folds the dock into its tab (what runs goes on, the conversation stays).
  useEffect(() => {
    if (otherPanelOpen) setCollapsed(true);
  }, [otherPanelOpen]);

  // The front door hides while the dock is open: the dock says when it is, and whether something runs in it.
  useEffect(() => {
    aiDockStore.set({ open, building: running });
  }, [open, running]);
  useEffect(() => () => aiDockStore.set({ open: false, building: false }), []);

  // The first contact with 3dnaklik.si: only once the dock is open.
  const loadAccount = useCallback(async () => {
    setAccount({ status: "loading" });
    try {
      setSession(await fetchSession());
    } catch (error) {
      setAccount({ status: "error", code: errorCode(error) });
    }
  }, [setSession]);
  useEffect(() => {
    if (!open) return;
    if (account.status === "idle" || account.status === "error") void loadAccount();
    // Signed out: read again quietly, in case the sign-in happened while the dock was closed.
    else if (account.status === "signedOut") refresh();
    // Only on opening: a failed load waits for Try again or the next opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // While the dock is open the session is read again on focus: a sign-in finished elsewhere (a popup left behind
  // after "Use email instead", an email link clicked after the sign-in view stopped waiting), credits bought in a tab.
  const signedIn = account.status === "signedIn" ? account.session : null;
  const known = account.status === "signedIn" || account.status === "signedOut";
  const watching = open && (known || account.status === "error");
  useEffect(() => {
    if (!watching) return;
    return watchSession(setSession, fetchSession, signedIn);
    // The watch starts from what is shown; it is renewed when that changes.
  }, [watching, signedIn, setSession]);

  // Signed in: a sign-in started the old new-tab way is done, and the prices are read (once; again after a failure).
  const signedInNow = signedIn !== null;
  useEffect(() => {
    if (!signedInNow) return;
    clearSignInStarted(storage("localStorage"));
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

  /** To the card that names the price, through the router (free) for Auto without a photo. It never starts a run. */
  const proceed = async (sent: Sent) => {
    if (!needsRouting(sent.engine, sent.photo !== null)) {
      setStage({ kind: "choose", route: null, ...choiceCard(sent.engine, sent.photo !== null) });
      return;
    }
    setStage({ kind: "routing" });
    let route: RouteAnswer | null = null;
    try {
      route = await routePrompt(sent.prompt, lang);
    } catch (error) {
      // The router is a free helper and never blocks: without it both ways are offered, none chosen.
      if (errorCode(error) === "unauthorized" && requestRef.current === sent) {
        setStage({ kind: "none" });
        signedOut();
        return;
      }
    }
    if (requestRef.current !== sent) return;
    setStage({ kind: "choose", route, ...choiceCard(sent.engine, false, route) });
  };

  // A request waiting while signed in goes on to its card: after Send, and after a sign-in however it was noticed
  // (the sign-in view, the focus watch, the dock opened again). This is the only way from a request to its card.
  useEffect(() => {
    if (signedInNow && request && stage.kind === "none") void proceed(request);
    // proceed belongs to this render; these decide whether it runs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedInNow, request, stage.kind]);

  const send = () => {
    if (running || stage.kind === "routing" || !requestReady(draft, engine, photo)) return;
    build.reset();
    mesh.reset();
    const sent: Sent = { prompt: draft.trim(), engine, photo };
    requestRef.current = sent;
    setRequest(sent);
    setStage({ kind: "none" });
    setDraft("");
    setPhoto(null);
  };

  // The event's request, once the account is known (signed out, it then waits in the conversation for the sign-in).
  useEffect(() => {
    if (!autoSend || !known) return;
    setAutoSend(false);
    send();
    // send reads this render's draft, which the event filled.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSend, known]);

  useEffect(() => {
    if (!focusComposer.current || !composerRef.current) return;
    focusComposer.current = false;
    composerRef.current.focus();
  });

  /** Back (the request returns to the composer, unless something new is typed there) or New request (all cleared). */
  const clearRequest = (refill: boolean) => {
    build.reset();
    mesh.reset();
    if (!refill) {
      setDraft("");
      setPhoto(null);
    } else if (request && !draft.trim() && !photo) {
      setDraft(request.prompt);
      setPhoto(request.photo);
    }
    requestRef.current = null;
    setRequest(null);
    setStage({ kind: "none" });
    focusComposer.current = true;
  };

  const route = stage.kind === "choose" ? stage.route : null;
  const prompts = { cad: promptFor("cad", request?.prompt ?? "", route), mesh: promptFor("mesh", request?.prompt ?? "", route) };
  const confirm = (choice: Choice) => {
    if (!request) return;
    if (choice === "cad") {
      setStage({ kind: "build" });
      build.start(prompts.cad);
    } else if (choice === "mesh") {
      setStage({ kind: "mesh" });
      mesh.startPreview(prompts.mesh);
    } else if (request.photo) {
      setStage({ kind: "mesh" });
      const words = request.prompt;
      mesh.startPhoto(request.photo, words.length >= 3 && words.length <= 400 ? words : "");
    }
  };

  const orderCadPrint = () => {
    // "Send to 3DnaKlik" lives in the export window (lib/sendBridge.ts): it opens in the dock's spot, for the whole
    // design (LayerlingEditor clears the selection the build left), and the dock folds into its tab.
    setCollapsed(true);
    window.dispatchEvent(new Event(OPEN_EXPORT_EVENT));
  };

  if (!open) return null;
  const waitingForSignIn = account.status === "signedOut" && (request !== null || stage.kind !== "none");
  return (
    <ForkAiDock
      lang={lang}
      session={signedIn}
      collapsed={collapsed}
      // Opened again from the tab through the event, on which the editor closes its window in the dock's spot.
      onCollapse={(next) => (next ? setCollapsed(true) : openAiPanel())}
      onClose={() => {
        setOpen(false);
        setCollapsed(false);
      }}
      closeDisabled={running}
      tabLabel={running ? text.tabBuilding : text.tabIdle}
      footer={
        running ? null : (
          <ForkAiComposer
            lang={lang}
            engine={engine}
            onEngine={chooseEngine}
            prompt={draft}
            onPrompt={setDraft}
            photo={photo}
            onPhoto={setPhoto}
            placeholder={text.composerPlaceholderFirst}
            disabled={stage.kind === "routing"}
            onSend={send}
            inputRef={composerRef}
          />
        )
      }
    >
      {request ? <RequestBubble lang={lang} sent={request} /> : <Welcome lang={lang} signedOut={account.status === "signedOut"} />}
      {account.status === "idle" || account.status === "loading" ? <AiBusy>{text.connecting}</AiBusy> : null}
      {account.status === "error" ? <AiErrorNotice code={account.code} lang={lang} onRetry={() => void loadAccount()} /> : null}
      {signedIn && pricesError ? <AiErrorNotice code={pricesError} lang={lang} onRetry={() => setPricesTry((count) => count + 1)} /> : null}
      {stage.kind === "routing" ? <AiBusy>{text.routing}</AiBusy> : null}
      {stage.kind === "choose" && signedIn && request ? (
        prices ? (
          <ForkAiChoiceView
            lang={lang}
            options={stage.options}
            preselected={stage.preselected}
            reason={stage.route?.reason ?? ""}
            prices={prices}
            session={signedIn}
            prompts={prompts}
            photo={stage.options.includes("photo") ? request.photo : null}
            onConfirm={confirm}
            onBack={() => clearRequest(true)}
          />
        ) : pricesError ? null : (
          <AiBusy>{text.connecting}</AiBusy>
        )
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
          onNewRequest={() => clearRequest(false)}
          onBack={() => clearRequest(true)}
        />
      ) : null}
      {stage.kind === "mesh" && signedIn ? (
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
          onNewRequest={() => clearRequest(false)}
          onBack={() => clearRequest(true)}
        />
      ) : null}
      {waitingForSignIn ? <ForkAiSignIn lang={lang} onSignedIn={setSession} /> : null}
    </ForkAiDock>
  );
}

/** The visitor's request, a bubble on the right (with the photo, when one was sent). */
function RequestBubble({ lang, sent }: { lang: AiLang; sent: Sent }) {
  const text = aiText(lang);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!sent.photo) return;
    const objectUrl = URL.createObjectURL(sent.photo);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [sent.photo]);
  return (
    <div className="fork-ai-bubble">
      {sent.photo && url ? <img src={url} alt={text.photoAlt} /> : null}
      <p>{sent.prompt || sent.photo?.name}</p>
    </div>
  );
}

/** A fresh dock: what it does, the sign-up credits while signed out, and who processes a request. */
function Welcome({ lang, signedOut }: { lang: AiLang; signedOut: boolean }) {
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
