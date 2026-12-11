"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AiBusy, AiErrorNotice, errorCode } from "@/components/ForkAiCommon";
import { PrivacyLine } from "@/components/ForkAiRequest";
import { fetchSession, type Session } from "@/lib/forkAccount";
import { AiApiError, requestEmailCode, verifyEmailCode } from "@/lib/forkAiClient";
import { codeDigits, openSignInPopup, waitForSession } from "@/lib/forkAiSignIn";
import { aiText, errorInfo, genericError, tooManyTries, type AiLang, type ErrorAction } from "@/lib/forkAiStrings";

/**
 * 3DnaKlik fork: signing in without leaving the editor, one item of the AI panel's conversation. Google or Apple sign
 * in a popup; with email, the main site mails a 6-digit code that is typed in here (its link signs in too). While the
 * popup is open or a code is out, the view waits for the session; the session goes to `onSignedIn` once. It only
 * signs in: nothing here starts anything that spends credits.
 */

type Step = "choose" | "popup" | "code" | "timeout";
/** The code field: open for typing, being checked, accepted (the session is being read), or used up. */
type CodeState = "typing" | "checking" | "accepted" | "expired";
type Problem = { text: string; action: ErrorAction; retry?: () => void; resend?: boolean };
type FocusTarget = "google" | "email" | "code" | "instead" | "tryAgain";

const CODE_LENGTH = 6;
/** Enough to catch a slip before asking for a code; the main site checks the address itself. */
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * A sign-in call's error in words. Too many codes asked for, too many tries (with the wait the answer named) and a bad
 * address have their own sentence, a lost connection keeps its own; every other code (send_failed, invalid_request,
 * sign_in_failed, ...) is named in the generic one, since the build's sentences (invalid_request's "Check the
 * description") would mislead here. `session` is the account read after an accepted code: rate-limited there, the code
 * worked, so it says so, with Try again (no tries to wait out, no email link to fall back to).
 */
function signInProblem(error: unknown, lang: AiLang, call: "email" | "verify" | "session"): { text: string; action: ErrorAction } {
  const code = errorCode(error);
  if (code === "rate_limited") {
    if (call === "email") return errorInfo("code_rate_limited", lang);
    if (call === "session") return { text: aiText(lang).signIn.accountNotLoaded, action: "retry" };
    return { text: tooManyTries(error instanceof AiApiError ? error.retryAfterMs : undefined, lang), action: "none" };
  }
  if (code === "invalid_email" || code === "network") return errorInfo(code, lang);
  return genericError(code, lang);
}

/** The tries a wrong code leaves (code_invalid's attemptsLeft), or null when the answer does not say. */
function attemptsLeft(error: unknown): number | null {
  const body = error instanceof AiApiError ? error.body : null;
  const left = body && typeof body === "object" ? (body as { attemptsLeft?: unknown }).attemptsLeft : undefined;
  return typeof left === "number" && Number.isFinite(left) ? left : null;
}

function GoogleMark() {
  return (
    <svg className="fork-ai-signin-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg className="fork-ai-signin-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

export function ForkAiSignIn({ lang, onSignedIn }: { lang: AiLang; onSignedIn: (session: Session) => void }) {
  const text = aiText(lang);
  const words = text.signIn;
  const id = useId();
  const [step, setStep] = useState<Step>("choose");
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  /** One more for every code sent: a new code waits for the session afresh. */
  const [round, setRound] = useState(0);
  const [code, setCode] = useState("");
  const [codeState, setCodeState] = useState<CodeState>("typing");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const googleRef = useRef<HTMLButtonElement>(null);
  const insteadRef = useRef<HTMLButtonElement>(null);
  const tryAgainRef = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<FocusTarget | null>(null);
  /** One more for every move between steps: an answer that arrives after the visitor moved on is dropped. */
  const moves = useRef(0);
  const popup = useRef<Window | null>(null);
  /** The codes checked for the code that is out, so each is sent once. */
  const tried = useRef(new Set<string>());
  const stopWaiting = useRef<(() => void) | null>(null);
  const sendingRef = useRef(false);
  const done = useRef(false);
  const alive = useRef(true);
  const handOn = useRef(onSignedIn);
  useEffect(() => {
    handOn.current = onSignedIn;
  });
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const finish = useCallback((session: Session) => {
    if (done.current || !alive.current) return;
    done.current = true;
    stopWaiting.current?.();
    try {
      popup.current?.close();
    } catch {
      // the browser severed the handle (the sign-in page's opener policy): the page closes itself anyway
    }
    popup.current = null;
    handOn.current(session);
  }, []);

  // The session is waited for while the popup is open and while a code is out (its email's link signs in too). A
  // timed-out popup says so; a code keeps its field, since the code itself still works until it expires.
  useEffect(() => {
    if (step !== "popup" && step !== "code") return;
    const stop = waitForSession({
      onSignedIn: finish,
      onTimeout: () => {
        if (!alive.current || step !== "popup") return;
        // "Use email instead" goes with the popup step: the focus goes on to Try again (unless it is elsewhere).
        focusNext.current = "tryAgain";
        setStep("timeout");
      },
    });
    stopWaiting.current = stop;
    return () => {
      stop();
      if (stopWaiting.current === stop) stopWaiting.current = null;
    };
  }, [step, round, finish]);

  // Focus follows the step, unless the visitor has gone on to work elsewhere in the editor meanwhile.
  useEffect(() => {
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    const active = document.activeElement;
    if (active && active !== document.body && !rootRef.current?.contains(active)) return;
    const element = { google: googleRef, email: emailRef, code: codeRef, instead: insteadRef, tryAgain: tryAgainRef }[target].current;
    element?.focus();
  });

  const go = (next: Step, focus: FocusTarget) => {
    moves.current += 1;
    setProblem(null);
    focusNext.current = focus;
    setStep(next);
  };

  const startPopup = (provider: "google" | "apple") => {
    popup.current = openSignInPopup(provider, lang).popup;
    go("popup", "instead");
  };

  const sendCode = async (address: string) => {
    if (sendingRef.current) return;
    if (!EMAIL_SHAPE.test(address)) {
      setProblem(errorInfo("invalid_email", lang));
      emailRef.current?.focus();
      return;
    }
    sendingRef.current = true;
    setSending(true);
    setProblem(null);
    const move = moves.current;
    try {
      await requestEmailCode(address, lang);
      if (!alive.current || moves.current !== move) return;
      tried.current = new Set();
      setSentTo(address);
      setCode("");
      setCodeState("typing");
      setRound((count) => count + 1);
      go("code", "code");
    } catch (error) {
      if (!alive.current || moves.current !== move) return;
      setProblem({ ...signInProblem(error, lang, "email"), retry: () => void sendCode(address) });
    } finally {
      sendingRef.current = false;
      if (alive.current) setSending(false);
    }
  };

  /** After an accepted code the cookie is set: read the session (the wait, still running, would find it too). */
  const loadSession = async (move: number) => {
    let failure: unknown = new AiApiError("sign_in_failed");
    try {
      const session = await fetchSession();
      if (session) return finish(session);
    } catch (error) {
      failure = error;
    }
    if (!alive.current || done.current || moves.current !== move) return;
    setProblem({
      ...signInProblem(failure, lang, "session"),
      retry: () => {
        setProblem(null);
        void loadSession(move);
      },
    });
  };

  const verify = async (address: string, digits: string) => {
    tried.current.add(digits);
    setCodeState("checking");
    setProblem(null);
    const move = moves.current;
    try {
      await verifyEmailCode(address, digits);
    } catch (error) {
      // After "Use a different email" a failure is moot; an accepted code still signs in, below.
      if (!alive.current || done.current || moves.current !== move) return;
      const failure = errorCode(error);
      const left = failure === "code_invalid" ? attemptsLeft(error) : null;
      setCode("");
      if (failure === "code_expired" || (left !== null && left <= 0)) {
        setCodeState("expired");
        setProblem({ text: words.expired, action: "none", resend: true });
        return;
      }
      setCodeState("typing");
      focusNext.current = "code";
      if (failure === "code_invalid") {
        setProblem(left === null ? { ...genericError(failure, lang), action: "none" } : { text: words.wrongCode(left), action: "none" });
        return;
      }
      // Not an answer about the code (offline, rate-limited, the server failed): the same code may be tried again.
      tried.current.delete(digits);
      setProblem({ ...signInProblem(error, lang, "verify"), retry: () => void verify(address, digits) });
      return;
    }
    if (!alive.current || done.current) return;
    setCodeState("accepted");
    await loadSession(move);
  };

  const onCode = (value: string) => {
    if (codeState !== "typing" || done.current) return;
    const digits = codeDigits(value);
    setCode(digits);
    if (digits.length === CODE_LENGTH && !tried.current.has(digits)) void verify(sentTo, digits);
  };

  const notice = problem ? (
    <AiErrorNotice info={problem} lang={lang} onRetry={problem.retry}>
      {problem.resend ? (
        <button type="button" disabled={sending} onClick={() => void sendCode(sentTo)}>
          {words.resend}
        </button>
      ) : null}
    </AiErrorNotice>
  ) : null;

  if (step === "popup") {
    return (
      <div className="fork-ai-signin" ref={rootRef}>
        <AiBusy>{words.popupWaiting}</AiBusy>
        <button type="button" ref={insteadRef} className="fork-ai-signin-text-button" onClick={() => go("choose", "email")}>
          {words.useEmail}
        </button>
      </div>
    );
  }

  if (step === "timeout") {
    return (
      <div className="fork-ai-signin" ref={rootRef}>
        <p className="fork-ai-signin-intro">{words.timeout}</p>
        <button type="button" ref={tryAgainRef} onClick={() => go("choose", "google")}>
          {text.tryAgain}
        </button>
      </div>
    );
  }

  if (step === "code") {
    const sentId = `${id}-sent`;
    const hintId = `${id}-hint`;
    const busy = codeState === "checking" || codeState === "accepted";
    return (
      <div className="fork-ai-signin" ref={rootRef}>
        <div className="fork-ai-signin-card">
          <p id={sentId} className="fork-ai-signin-sent">{words.sent(sentTo)}</p>
          <label className="visually-hidden" htmlFor={`${id}-code`}>{words.codeLabel}</label>
          <div className={`fork-ai-signin-code${codeState === "expired" ? " expired" : ""}`}>
            <input
              id={`${id}-code`}
              ref={codeRef}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              spellCheck={false}
              value={code}
              readOnly={codeState !== "typing"}
              aria-busy={busy}
              aria-describedby={`${sentId} ${hintId}`}
              onChange={(event) => onCode(event.currentTarget.value)}
            />
            {Array.from({ length: CODE_LENGTH }, (_, index) => (
              <span key={index} className={`fork-ai-signin-box${index === Math.min(code.length, CODE_LENGTH - 1) ? " cur" : ""}`} aria-hidden="true">
                {code[index] ?? ""}
              </span>
            ))}
          </div>
          {/* An accepted code whose session could not be read shows the problem alone, not "Checking…" beside it. */}
          {busy && !problem ? <AiBusy>{text.checking}</AiBusy> : null}
          {notice}
          <p id={hintId} className="fork-ai-signin-hint">{words.linkHint}</p>
        </div>
        <button
          type="button"
          className="fork-ai-signin-text-button"
          onClick={() => {
            setEmail(sentTo);
            go("choose", "email");
          }}
        >
          {words.otherEmail}
        </button>
      </div>
    );
  }

  return (
    <div className="fork-ai-signin" ref={rootRef}>
      <p className="fork-ai-signin-intro">{words.intro}</p>
      <div className="fork-ai-signin-providers">
        <button type="button" ref={googleRef} className="fork-ai-signin-provider" onClick={() => startPopup("google")}>
          <GoogleMark />
          <span>{words.google}</span>
        </button>
        <button type="button" className="fork-ai-signin-provider" onClick={() => startPopup("apple")}>
          <AppleMark />
          <span>{words.apple}</span>
        </button>
      </div>
      <p className="fork-ai-signin-or">{words.orEmail}</p>
      <form
        className="fork-ai-signin-email"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void sendCode(email.trim());
        }}
      >
        <label className="visually-hidden" htmlFor={`${id}-email`}>{words.emailLabel}</label>
        <input
          id={`${id}-email`}
          ref={emailRef}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={words.emailPlaceholder}
          value={email}
          onChange={(event) => setEmail(event.currentTarget.value)}
        />
        <button type="submit" className="fork-ai-signin-send" disabled={sending} aria-busy={sending}>
          {words.sendCode}
        </button>
      </form>
      {notice}
      <p className="fork-ai-signin-kept">{words.kept}</p>
      <PrivacyLine lang={lang} />
    </div>
  );
}
