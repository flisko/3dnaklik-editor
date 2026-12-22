"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ForkAiBuildStop, ForkAiBuildView, useAiBuild } from "@/components/ForkAiBuildView";
import { AiBusy, AiErrorNotice, errorCode } from "@/components/ForkAiCommon";
import { ForkAiComposer, requestReady } from "@/components/ForkAiComposer";
import { ForkAiEarlierRun, RequestBubble, Welcome, type EarlierRun } from "@/components/ForkAiConversation";
import { ForkAiDock } from "@/components/ForkAiDock";
import { ForkAiMeshView, meshWorking, useAiMesh } from "@/components/ForkAiMeshView";
import { ForkAiChoiceView } from "@/components/ForkAiRequest";
import { ForkAiSignIn } from "@/components/ForkAiSignIn";
import { fetchSession, watchSession, type Session } from "@/lib/forkAccount";
import {
  affordable, choiceCard, choiceCost, MESH_PROMPT_MAX, needsRouting, PROMPT_MIN, promptFor, readEngine, readPrices, sizeQuestion, storeEngine, withKnownSize,
  type Choice, type Engine, type Prices,
} from "@/lib/forkAiChoices";
import { getPricing, routePicture, routePrompt, type BuildBalances, type RouteAnswer } from "@/lib/forkAiClient";
import { OPEN_AI_EVENT, OPEN_EXPORT_EVENT } from "@/lib/forkAiConfig";
import { aiDockStore, aiRequestOf, openAiPanel, takePendingRequest, takeQueuedRequest, type AiRequest } from "@/lib/forkAiHandoff";
import { clearSignInStarted, takeAiResume } from "@/lib/forkAiResume";
import { aiLang, aiText, credits } from "@/lib/forkAiStrings";
import { useLanguage } from "@/lib/useLanguage";
import "./forkAiPanel.css";

/**
 * 3DnaKlik fork: "Build with AI", a conversation docked on the right (ForkAiDock.tsx) in which a visitor signed in
 * with their 3dnaklik.si account has Claude build an editable part in the open design, or Meshy make a mesh from a
 * description or a photo, paid in AI Studio credits. LayerlingEditor mounts it only when aiPanelEnabled().
 *
 * The ways in: the window event "fork:open-ai" (the toolbar's button, the command search; with a request from the
 * front door, which is sent as if Build was pressed, also when it was pressed before this chunk had mounted:
 * lib/forkAiHandoff.ts keeps it), a request the landing left in sessionStorage (filled in, not sent), and the return of
 * a sign-in tab of the old kind (lib/forkAiResume.ts).
 *
 * The focus stays in the dock while a run starts and ends (the button pressed goes away with its card or the composer):
 * Stop when a build starts, the dock itself while Meshy works, then Order a print when it went well, else the
 * composer. It is moved only when it was in the dock or had fallen to the page, never from the canvas or the ribbon.
 *
 * A request goes to the card that names its price, through the router for Auto. When the composer already knows the
 * price (signed in, the prices read, the engine fixed to an editable part or a sculpted shape, no photo, and the balance
 * covers it), its Send names it ("Build · 3 credits") and is that click: it starts at once (ruling R6). A request sent
 * while signed out waits in the conversation through the sign-in (ForkAiSignIn.tsx), then goes to the card: nothing
 * is spent without a click that names the price, and nothing starts by itself. A finished build folds into one line
 * when a follow-up is sent (ForkAiConversation.tsx). 3dnaklik.si is contacted only once the dock is open. Closing the
 * dock keeps what runs, and the conversation.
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
  /** The finished builds a follow-up folded away, oldest first. */
  const [earlier, setEarlier] = useState<EarlierRun[]>([]);
  const runKey = useRef(0);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const focusComposer = useRef(false);
  /** A request was sent from this dock: from then on its engine is its own, not re-read on a plain open. */
  const sentOnce = useRef(false);
  const dockRef = useRef<HTMLElement>(null);
  const stopRef = useRef<HTMLButtonElement>(null);
  const orderRef = useRef<HTMLButtonElement>(null);

  const signedOut = useCallback(() => setAccount({ status: "signedOut" }), []);
  const setSession = useCallback((session: Session | null) => setAccount(session ? { status: "signedIn", session } : { status: "signedOut" }), []);
  const setBalances = useCallback((balances: BuildBalances) => {
    setAccount((current) => (current.status === "signedIn" ? { status: "signedIn", session: { ...current.session, balances } } : current));
  }, []);
  /** Reads the account again; true once the balance shown is the one it answered. */
  const refresh = useCallback(
    () =>
      fetchSession().then(
        (session) => {
          setSession(session);
          return session !== null;
        },
        () => false,
      ),
    [setSession],
  );
  const build = useAiBuild({ lang, onBalances: setBalances, onRefresh: refresh, onSignedOut: signedOut });
  const mesh = useAiMesh({ onBalances: setBalances, onRefresh: refresh, onSignedOut: signedOut });
  const running = build.state.phase === "running" || meshWorking(mesh.state.phase);
  // A paid Meshy model lost on the way waits for Try again (it fetches it, without paying again): a new request would
  // reset it and lose it, so the composer gives way until then.
  const meshHeld = mesh.state.runningId !== null;

  const chooseEngine = useCallback((next: Engine) => {
    setEngine(next);
    storeEngine(storage("localStorage"), next);
  }, []);

  // The ways in: the event (with or without a request), a request sent before this mounted, the landing's request, the
  // return of an old sign-in tab.
  useEffect(() => {
    const take = (incoming: AiRequest & { photo: File | null }) => {
      setOpen(true);
      setCollapsed(false);
      setDraft(incoming.prompt);
      chooseEngine(incoming.engine);
      setPhoto(incoming.photo);
      setAutoSend(true);
    };
    const show = (event: Event) => {
      // Heard here: what openAiPanel kept for a dock not yet mounted is this event's own request (or an older one).
      takeQueuedRequest();
      const incoming = aiRequestOf((event as CustomEvent).detail);
      if (incoming) return take(incoming);
      setOpen(true);
      setCollapsed(false);
      // A plain open (the toolbar, the tab) before anything was sent: the engine chosen meanwhile on the front door,
      // which shares the stored choice.
      if (!sentOnce.current) setEngine(readEngine(storage("localStorage")));
    };
    window.addEventListener(OPEN_AI_EVENT, show);
    setEngine(readEngine(storage("localStorage")));
    // The front door's Build pressed before this chunk mounted: the same way as the event, once.
    const queued = takeQueuedRequest();
    if (queued) take(queued);
    // The landing's request is filled in, not sent: the visitor sees it and presses Build.
    const pending = takePendingRequest(storage("sessionStorage"));
    if (pending) {
      setDraft(pending.prompt);
      setEngine(pending.engine);
      // The visitor submitted on the landing: Enter (or Build) goes on from the composer, the caret after their words.
      focusComposer.current = true;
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
  /** The credits the account holds, after the last build the server answered with its balance. */
  const left = signedIn ? signedIn.balances.free_gpu + signedIn.balances.paid : null;
  /** What is left after the build, once the balance shown is the one after it (else the card says only what it used). */
  const buildLeft = build.state.balancesFresh ? left : null;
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

  /** To the card that names the price, through the router (free) for Auto, with words or a picture. It never starts a run. */
  const proceed = async (sent: Sent) => {
    const hasPhoto = sent.photo !== null;
    if (!needsRouting(sent.engine)) {
      setStage({ kind: "choose", route: null, ...choiceCard(sent.engine, hasPhoto) });
      return;
    }
    setStage({ kind: "routing" });
    let route: RouteAnswer | null = null;
    try {
      route = sent.photo ? await routePicture(sent.photo, sent.prompt, lang) : await routePrompt(sent.prompt, lang);
    } catch (error) {
      // The router is a free helper and never blocks: without it both ways are offered, none chosen.
      if (errorCode(error) === "unauthorized" && requestRef.current === sent) {
        setStage({ kind: "none" });
        signedOut();
        return;
      }
    }
    if (requestRef.current !== sent) return;
    setStage({ kind: "choose", route, ...choiceCard(sent.engine, hasPhoto, route) });
  };

  // A request waiting while signed in goes on to its card: after Send, and after a sign-in however it was noticed
  // (the sign-in view, the focus watch, the dock opened again). This is the only way from a request to its card.
  useEffect(() => {
    if (signedInNow && request && stage.kind === "none") void proceed(request);
    // proceed belongs to this render; these decide whether it runs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedInNow, request, stage.kind]);

  /** Starts the chosen way for its named price: the card's priced click, or the composer's priced Send. */
  const begin = (choice: Choice, sent: Sent, prompt: string) => {
    if (choice === "cad") {
      setStage({ kind: "build" });
      // A picture goes with the description: Claude rebuilds the part it shows, to the sizes on it or the one given.
      build.start(prompt, sent.photo);
    } else if (choice === "mesh") {
      setStage({ kind: "mesh" });
      mesh.startPreview(prompt);
    } else if (sent.photo) {
      setStage({ kind: "mesh" });
      // The words go with the photo only when Meshy takes them.
      const words = sent.prompt.trim();
      mesh.startPhoto(sent.photo, words.length >= PROMPT_MIN && words.length <= MESH_PROMPT_MAX ? words : "");
    }
  };

  /**
   * Sends the composer's request. `priced`: the way the Send button named the price of, a click that starts it at once;
   * without it the request goes to its card. A finished build folds into one line of the conversation.
   */
  const send = (priced: Choice | null = null) => {
    // build.busy() and mesh.busy() read what runs now: a double click is one request, and never resets a paid job.
    if (running || meshHeld || build.busy() || mesh.busy() || stage.kind === "routing" || !requestReady(draft, engine, photo)) return;
    if (stage.kind === "build" && build.state.phase === "done" && request) {
      const run: EarlierRun = { key: (runKey.current += 1), prompt: request.prompt, photo: request.photo, state: build.state, price: prices?.build ?? null, left: buildLeft };
      setEarlier((runs) => [...runs, run]);
    }
    build.reset();
    mesh.reset();
    sentOnce.current = true;
    const sent: Sent = { prompt: draft.trim(), engine, photo };
    requestRef.current = sent;
    setRequest(sent);
    setDraft("");
    setPhoto(null);
    if (priced) begin(priced, sent, sent.prompt);
    else setStage({ kind: "none" });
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
    const end = composerRef.current.value.length;
    composerRef.current.setSelectionRange(end, end);
  });

  // The focus follows a run: the button pressed goes away with its card (or the composer with the footer), Stop
  // becomes the composer again when the build ends. Without this it falls to the page, and Escape no longer reaches
  // the dock. Only when the focus was in the dock or had fallen to the page: never from the canvas or the ribbon.
  const lastPhases = useRef({ build: build.state.phase, mesh: mesh.state.phase });
  useEffect(() => {
    const before = lastPhases.current;
    const now = { build: build.state.phase, mesh: mesh.state.phase };
    lastPhases.current = now;
    let want: "stop" | "order" | "composer" | "dock" | null = null;
    if (now.build !== before.build) {
      if (now.build === "running") want = "stop";
      else if (now.build === "done" || now.build === "error") {
        const wentWell = now.build === "done" && build.state.status === "done" && !build.state.stopped;
        want = wentWell ? "order" : "composer";
      }
    }
    // Also when the build changed in the same commit without a place for the focus (a priced Send of a sculpted shape
    // resets the finished build as Meshy starts).
    if (!want && now.mesh !== before.mesh) {
      // Meshy has no Stop: the dock itself holds the focus while it works.
      if (meshWorking(now.mesh)) want = meshWorking(before.mesh) ? null : "dock";
      else if (now.mesh === "done") want = "order";
      else if (now.mesh === "preview" || now.mesh === "error") want = "composer";
    }
    const dock = dockRef.current;
    if (!want || !dock || dock.hidden) return;
    const active = document.activeElement;
    if (active && active !== document.body && !dock.contains(active)) return;
    const target =
      (want === "stop" ? stopRef.current : null) ??
      (want === "order" ? orderRef.current : null) ??
      (want !== "dock" ? composerRef.current : null) ??
      dock;
    target.focus();
  }, [build.state.phase, build.state.status, build.state.stopped, mesh.state.phase]);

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
  // A drawing sent without words is built as it is drawn.
  const cadPrompt = promptFor("cad", request?.prompt ?? "", route) || (request?.photo ? text.drawingPrompt : "");
  const prompts = { cad: cadPrompt, mesh: promptFor("mesh", request?.prompt ?? "", route) };
  const askSize = sizeQuestion(Boolean(request?.photo), route);
  const confirm = (choice: Choice, size: string) => {
    if (!request) return;
    if (choice === "cad") begin(choice, request, withKnownSize(prompts.cad, text.sizeLead, askSize, size));
    else begin(choice, request, choice === "photo" ? request.prompt : prompts[choice]);
  };

  const openExport = () => {
    // "Send to 3DnaKlik" and the STL download live in the export window (lib/sendBridge.ts): it opens in the dock's
    // spot, for the whole design (LayerlingEditor clears the selection the build left), and the dock folds into its tab.
    setCollapsed(true);
    window.dispatchEvent(new Event(OPEN_EXPORT_EVENT));
  };

  // The composer's Send names the price when it knows it (ruling R6): the engine fixed, no photo (a photo has its own
  // way and price on its card), the prices read, and the balance covering it. Else the card names it. A click on it
  // starts the run; Enter in the field still goes to the card (no click on the button that names the price). While the
  // router reads a request or its card waits, the card's is the one priced button: Send names no price then (a new
  // request typed meanwhile goes to its own card). The same while a refused start, once stopped, offers its restart.
  const restartWaits = stage.kind === "build" && build.state.phase === "error" && build.state.active?.stopped === true;
  const cardWaits = stage.kind === "routing" || stage.kind === "choose" || restartWaits;
  const fixed: Choice | null = !photo && !cardWaits && (engine === "cad" || engine === "mesh") ? engine : null;
  const fixedCost = fixed && prices ? choiceCost(fixed, prices) : null;
  const priced =
    fixed && signedIn && fixedCost?.available && fixedCost.now !== null && affordable(signedIn.balances, fixedCost.now, fixedCost.paidOnly)
      ? { choice: fixed, label: text.confirm[fixed], price: credits(fixedCost.now, lang) }
      : null;
  const followUp = earlier.length > 0 || (stage.kind === "build" && build.state.phase === "done");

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
      tabName={running ? text.expandBuilding : text.expand}
      dockRef={dockRef}
      footer={
        build.state.phase === "running" ? (
          <ForkAiBuildStop lang={lang} stopped={build.state.stopped} onStop={build.stop} buttonRef={stopRef} />
        ) : running || meshHeld ? null : (
          <ForkAiComposer
            lang={lang}
            engine={engine}
            onEngine={chooseEngine}
            prompt={draft}
            onPrompt={setDraft}
            photo={photo}
            onPhoto={setPhoto}
            placeholder={followUp ? text.followUp : text.composerPlaceholderFirst}
            action={priced?.label}
            price={priced?.price ?? null}
            disabled={stage.kind === "routing"}
            // Only the click on the Send that names the price is that priced click; Enter in the field goes to the card.
            onSend={(how) => send(how === "button" ? (priced?.choice ?? null) : null)}
            inputRef={composerRef}
          />
        )
      }
    >
      {earlier.map((run) => <ForkAiEarlierRun key={run.key} lang={lang} run={run} />)}
      {request ? (
        <RequestBubble lang={lang} prompt={request.prompt} photo={request.photo} />
      ) : earlier.length ? null : (
        <Welcome lang={lang} signedOut={account.status === "signedOut"} />
      )}
      {account.status === "idle" || account.status === "loading" ? <AiBusy>{text.connecting}</AiBusy> : null}
      {account.status === "error" ? <AiErrorNotice code={account.code} lang={lang} onRetry={() => void loadAccount()} /> : null}
      {signedIn && pricesError ? <AiErrorNotice code={pricesError} lang={lang} onRetry={() => setPricesTry((count) => count + 1)} /> : null}
      {stage.kind === "routing" ? <AiBusy>{request?.photo ? text.routingPhoto : text.routing}</AiBusy> : null}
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
            photo={request.photo}
            askSize={askSize}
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
          left={buildLeft}
          onStopActive={() => void build.stopActive()}
          onRestart={build.restart}
          onCheckPrint={() => void build.checkPrint()}
          onOrderPrint={openExport}
          onDownload={openExport}
          onBack={() => clearRequest(true)}
          orderRef={orderRef}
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
          orderRef={orderRef}
        />
      ) : null}
      {waitingForSignIn ? <ForkAiSignIn lang={lang} onSignedIn={setSession} /> : null}
    </ForkAiDock>
  );
}
