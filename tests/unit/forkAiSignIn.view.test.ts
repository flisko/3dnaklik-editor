// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/forkAiSignIn", async (original) => ({
  ...(await original<typeof import("@/lib/forkAiSignIn")>()),
  openSignInPopup: vi.fn(),
  waitForSession: vi.fn(),
}));
vi.mock("@/lib/forkAiClient", async (original) => ({
  ...(await original<typeof import("@/lib/forkAiClient")>()),
  requestEmailCode: vi.fn(),
  verifyEmailCode: vi.fn(),
}));
vi.mock("@/lib/forkAccount", async (original) => ({
  ...(await original<typeof import("@/lib/forkAccount")>()),
  fetchSession: vi.fn(),
}));

import { ForkAiSignIn } from "@/components/ForkAiSignIn";
import { fetchSession, type Session } from "@/lib/forkAccount";
import { AiApiError, requestEmailCode, verifyEmailCode } from "@/lib/forkAiClient";
import { openSignInPopup, waitForSession, type WaitForSessionOptions } from "@/lib/forkAiSignIn";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SESSION: Session = { email: "ana@example.com", balances: { free_gpu: 15, paid: 0 }, active: 0 };

let root: Root | null = null;
let host: HTMLElement;
let cancel = vi.fn();
let onSignedIn = vi.fn();
let popup: { close: ReturnType<typeof vi.fn> };
beforeEach(() => {
  cancel = vi.fn();
  onSignedIn = vi.fn();
  popup = { close: vi.fn() };
  vi.mocked(waitForSession).mockReset().mockReturnValue(cancel);
  vi.mocked(openSignInPopup).mockReset().mockReturnValue({ popup: popup as unknown as Window, tab: false });
  vi.mocked(requestEmailCode).mockReset().mockResolvedValue({ ok: true });
  vi.mocked(verifyEmailCode).mockReset().mockResolvedValue({ ok: true });
  vi.mocked(fetchSession).mockReset().mockResolvedValue(SESSION);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root!.render(createElement(ForkAiSignIn, { lang: "en", onSignedIn })));
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = "";
});

const flush = async () => {
  await act(async () => {
    for (let index = 0; index < 5; index += 1) await Promise.resolve();
  });
};

const button = (label: string) => [...host.querySelectorAll<HTMLButtonElement>("button")].find((element) => element.textContent?.trim() === label);
const emailField = () => host.querySelector<HTMLInputElement>('input[type="email"]');
const codeField = () => host.querySelector<HTMLInputElement>('input[autocomplete="one-time-code"]');

async function click(element: HTMLElement | undefined) {
  expect(element).toBeTruthy();
  act(() => element!.click());
  await flush();
}

function fill(input: HTMLInputElement | null, value: string) {
  expect(input).toBeTruthy();
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input!.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function toCodeStep() {
  fill(emailField(), "ana@example.com");
  await click(button("Email me a code"));
}

const lastWait = (): WaitForSessionOptions => vi.mocked(waitForSession).mock.calls.at(-1)![0];

describe("the sign-in view", () => {
  it("shows the ways to sign in, the kept request and the privacy line, and asks for nothing yet", () => {
    const text = host.textContent ?? "";
    expect(text).toContain("Sign in to build it. New accounts get 15 free credits.");
    expect(button("Continue with Google")).toBeTruthy();
    expect(button("Continue with Apple")).toBeTruthy();
    expect(text).toContain("or with email");
    expect(emailField()).toBeTruthy();
    expect(text).toContain("Your request is kept. After you sign in, you confirm the price with one click.");
    expect(text).toContain("Anthropic");
    expect(waitForSession).not.toHaveBeenCalled();
    expect(fetchSession).not.toHaveBeenCalled();
  });

  it("Google opens the popup and waits", async () => {
    await click(button("Continue with Google"));
    expect(openSignInPopup).toHaveBeenCalledWith("google", "en");
    expect(host.querySelector(".fork-ai-busy")!.textContent).toContain("Finish signing in in the window that opened.");
    expect(waitForSession).toHaveBeenCalledTimes(1);
    expect(emailField()).toBeNull();
    await click(button("Use email instead"));
    expect(cancel).toHaveBeenCalled();
    expect(emailField()).toBeTruthy();
    expect(document.activeElement).toBe(emailField());
  });

  it("closes the popup when the session arrives and hands the session on", async () => {
    await click(button("Continue with Apple"));
    expect(openSignInPopup).toHaveBeenCalledWith("apple", "en");
    act(() => lastWait().onSignedIn(SESSION));
    expect(popup.close).toHaveBeenCalledTimes(1);
    expect(onSignedIn).toHaveBeenCalledTimes(1);
    expect(onSignedIn).toHaveBeenCalledWith(SESSION);
  });

  it("a popup the browser severed fails silently", async () => {
    popup.close.mockImplementation(() => {
      throw new Error("severed");
    });
    await click(button("Continue with Google"));
    act(() => lastWait().onSignedIn(SESSION));
    expect(onSignedIn).toHaveBeenCalledWith(SESSION);
  });

  it("after the wait times out, says so and offers Try again", async () => {
    await click(button("Continue with Google"));
    act(() => lastWait().onTimeout());
    expect(host.textContent).toContain("You're not signed in yet. Try again.");
    await click(button("Try again"));
    expect(button("Continue with Google")).toBeTruthy();
  });

  it("the timeout puts the focus on Try again, from Use email instead or from the page", async () => {
    await click(button("Continue with Google"));
    const instead = button("Use email instead")!;
    act(() => instead.focus());
    act(() => lastWait().onTimeout());
    expect(document.activeElement).toBe(button("Try again"));
    // Once more with the focus fallen to the page (the button it was on went away): Escape reaches the dock again.
    await click(button("Try again"));
    await click(button("Continue with Google"));
    act(() => (document.activeElement as HTMLElement | null)?.blur());
    expect(document.activeElement).toBe(document.body);
    act(() => lastWait().onTimeout());
    expect(document.activeElement).toBe(button("Try again"));
  });

  it("the timeout does not take the focus from elsewhere in the editor", async () => {
    const canvas = document.createElement("canvas");
    canvas.tabIndex = 0;
    document.body.append(canvas);
    await click(button("Continue with Google"));
    act(() => canvas.focus());
    act(() => lastWait().onTimeout());
    expect(button("Try again")).toBeTruthy();
    expect(document.activeElement).toBe(canvas);
  });

  it("email sends a code and the sixth digit verifies once", async () => {
    await toCodeStep();
    expect(requestEmailCode).toHaveBeenCalledWith("ana@example.com", "en");
    expect(host.textContent).toContain("We sent a 6-digit code to ana@example.com.");
    expect(host.textContent).toContain("The email also has a link, if you'd rather click.");
    // A clicked email link also signs in: the view waits for the session in the code step too.
    expect(waitForSession).toHaveBeenCalledTimes(1);
    fill(codeField(), "482");
    expect(verifyEmailCode).not.toHaveBeenCalled();
    fill(codeField(), "482 913");
    expect(codeField()!.value).toBe("482913");
    expect(verifyEmailCode).toHaveBeenCalledTimes(1);
    expect(verifyEmailCode).toHaveBeenCalledWith("ana@example.com", "482913");
    await flush();
    expect(fetchSession).toHaveBeenCalledTimes(1);
    expect(onSignedIn).toHaveBeenCalledTimes(1);
    expect(onSignedIn).toHaveBeenCalledWith(SESSION);
    fill(codeField(), "482 913");
    await flush();
    expect(verifyEmailCode).toHaveBeenCalledTimes(1);
    expect(onSignedIn).toHaveBeenCalledTimes(1);
  });

  it("a wrong code shows the attempts left and keeps the field", async () => {
    vi.mocked(verifyEmailCode).mockRejectedValueOnce(new AiApiError("code_invalid", 400, { error: "code_invalid", attemptsLeft: 2 }));
    await toCodeStep();
    fill(codeField(), "111111");
    await flush();
    expect(host.querySelector(".fork-ai-error")!.textContent).toContain("Wrong code. 2 tries left.");
    expect(codeField()!.value).toBe("");
    expect(codeField()!.disabled).toBe(false);
    expect(codeField()!.readOnly).toBe(false);
    expect(onSignedIn).not.toHaveBeenCalled();
    fill(codeField(), "482913");
    await flush();
    expect(verifyEmailCode).toHaveBeenCalledTimes(2);
    expect(onSignedIn).toHaveBeenCalledWith(SESSION);
  });

  it("an expired code offers a new one", async () => {
    vi.mocked(verifyEmailCode).mockRejectedValueOnce(new AiApiError("code_expired", 400, { error: "code_expired" }));
    await toCodeStep();
    fill(codeField(), "482913");
    await flush();
    expect(host.querySelector(".fork-ai-error")!.textContent).toContain("This code has expired. Send a new one.");
    await click(button("Send a new code"));
    expect(requestEmailCode).toHaveBeenCalledTimes(2);
    expect(requestEmailCode).toHaveBeenLastCalledWith("ana@example.com", "en");
    expect(host.querySelector(".fork-ai-error")).toBeNull();
    fill(codeField(), "482913");
    await flush();
    expect(verifyEmailCode).toHaveBeenCalledTimes(2);
  });

  it("the last try used up reads as an expired code", async () => {
    vi.mocked(verifyEmailCode).mockRejectedValueOnce(new AiApiError("code_invalid", 400, { error: "code_invalid", attemptsLeft: 0 }));
    await toCodeStep();
    fill(codeField(), "111111");
    await flush();
    expect(host.textContent).toContain("This code has expired. Send a new one.");
    expect(button("Send a new code")).toBeTruthy();
  });

  it("names a rate-limited email and a bad address, and keeps the generic sentence for the rest", async () => {
    vi.mocked(requestEmailCode).mockRejectedValueOnce(new AiApiError("rate_limited", 429, { error: "rate_limited" }));
    await toCodeStep();
    expect(host.querySelector(".fork-ai-error")!.textContent).toContain("Too many codes asked for. Try again in 15 minutes.");
    expect(codeField()).toBeNull();
    vi.mocked(requestEmailCode).mockRejectedValueOnce(new AiApiError("invalid_email", 400, { error: "invalid_email" }));
    await click(button("Email me a code"));
    expect(host.querySelector(".fork-ai-error")!.textContent).toContain("Check the email address.");
    vi.mocked(requestEmailCode).mockRejectedValueOnce(new AiApiError("invalid_request", 400, { error: "invalid_request" }));
    await click(button("Email me a code"));
    expect(host.querySelector(".fork-ai-error")!.textContent).toContain("That did not work (invalid_request). Try again.");
    await click(button("Try again"));
    expect(requestEmailCode).toHaveBeenCalledTimes(4);
    expect(codeField()).toBeTruthy();
  });

  it("a rate-limited code check names the wait from Retry-After, and 15 minutes without one", async () => {
    vi.mocked(verifyEmailCode)
      .mockRejectedValueOnce(new AiApiError("rate_limited", 429, { error: "rate_limited" }, 120_000))
      .mockRejectedValueOnce(new AiApiError("rate_limited", 429, { error: "rate_limited" }));
    await toCodeStep();
    fill(codeField(), "482913");
    await flush();
    expect(host.querySelector(".fork-ai-error")!.textContent).toContain("Too many tries. Try again in 2 minutes, or use the sign-in link in the email.");
    expect(host.textContent).not.toContain("Too many requests at once");
    // The field is open again: the same code can be typed once the wait is over.
    expect(codeField()!.readOnly).toBe(false);
    fill(codeField(), "482913");
    await flush();
    expect(verifyEmailCode).toHaveBeenCalledTimes(2);
    expect(host.querySelector(".fork-ai-error")!.textContent).toContain("Too many tries. Try again in 15 minutes, or use the sign-in link in the email.");
  });

  it("speaks the wait in Slovenian", async () => {
    act(() => root!.unmount());
    root = createRoot(host);
    act(() => root!.render(createElement(ForkAiSignIn, { lang: "sl", onSignedIn })));
    vi.mocked(verifyEmailCode).mockRejectedValueOnce(new AiApiError("rate_limited", 429, { error: "rate_limited" }, 3 * 3_600_000));
    fill(emailField(), "ana@example.com");
    await click(button("Pošlji mi kodo"));
    fill(codeField(), "482913");
    await flush();
    expect(host.querySelector(".fork-ai-error")!.textContent).toContain("Preveč poskusov. Poskusi znova čez 3 ure ali uporabi povezavo za prijavo v e-pošti.");
  });

  it("checks the address before asking for a code", async () => {
    fill(emailField(), "not an address");
    await click(button("Email me a code"));
    expect(requestEmailCode).not.toHaveBeenCalled();
    expect(host.querySelector(".fork-ai-error")!.textContent).toContain("Check the email address.");
  });

  it("drops a code request that answers after the visitor chose Google instead", async () => {
    let answer: (value: { ok: true }) => void = () => undefined;
    vi.mocked(requestEmailCode).mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    fill(emailField(), "ana@example.com");
    await click(button("Email me a code"));
    await click(button("Continue with Google"));
    await act(async () => answer({ ok: true }));
    await flush();
    expect(codeField()).toBeNull();
    expect(host.textContent).toContain("Finish signing in in the window that opened.");
  });

  it("an accepted code whose session cannot be read yet offers Try again, which reads it again", async () => {
    vi.mocked(fetchSession).mockRejectedValueOnce(new AiApiError("network", 0, null));
    await toCodeStep();
    fill(codeField(), "482913");
    await flush();
    expect(host.querySelector(".fork-ai-error")!.textContent).toContain("3DnaKlik could not be reached.");
    expect(codeField()!.readOnly).toBe(true);
    // The problem shows alone: no "Checking…" spinner beside it.
    expect(host.querySelector(".fork-ai-busy")).toBeNull();
    expect(host.textContent).not.toContain("Checking…");
    await click(button("Try again"));
    expect(verifyEmailCode).toHaveBeenCalledTimes(1);
    expect(fetchSession).toHaveBeenCalledTimes(2);
    expect(onSignedIn).toHaveBeenCalledWith(SESSION);
  });

  it("an accepted code whose account read is rate-limited says the sign-in worked, with Try again, not the code's wait", async () => {
    vi.mocked(fetchSession).mockRejectedValueOnce(new AiApiError("rate_limited", 429, { error: "rate_limited" }, 120_000));
    await toCodeStep();
    fill(codeField(), "482913");
    await flush();
    const said = host.querySelector(".fork-ai-error")!.textContent;
    expect(said).toContain("Signed in, but your account didn't load. Try again.");
    expect(said).not.toContain("Too many tries");
    expect(said).not.toContain("sign-in link");
    expect(codeField()!.readOnly).toBe(true);
    await click(button("Try again"));
    expect(verifyEmailCode).toHaveBeenCalledTimes(1);
    expect(fetchSession).toHaveBeenCalledTimes(2);
    expect(onSignedIn).toHaveBeenCalledWith(SESSION);
  });

  it("says so in Slovenian too", async () => {
    act(() => root!.unmount());
    root = createRoot(host);
    act(() => root!.render(createElement(ForkAiSignIn, { lang: "sl", onSignedIn })));
    vi.mocked(fetchSession).mockRejectedValueOnce(new AiApiError("rate_limited", 429, { error: "rate_limited" }));
    fill(emailField(), "ana@example.com");
    await click(button("Pošlji mi kodo"));
    fill(codeField(), "482913");
    await flush();
    const said = host.querySelector(".fork-ai-error")!.textContent;
    expect(said).toContain("Prijava je uspela, a računa ni bilo mogoče naložiti. Poskusi znova.");
    expect(said).not.toContain("Preveč poskusov");
    expect(button("Poskusi znova")).toBeTruthy();
  });

  it("Use a different email goes back with the address filled in and stops waiting", async () => {
    await toCodeStep();
    await click(button("Use a different email"));
    expect(cancel).toHaveBeenCalled();
    expect(emailField()!.value).toBe("ana@example.com");
  });

  it("unmount stops waiting", async () => {
    await toCodeStep();
    expect(cancel).not.toHaveBeenCalled();
    act(() => root!.unmount());
    root = null;
    expect(cancel).toHaveBeenCalled();
  });

  it("the code field is set up for one-time codes", async () => {
    await toCodeStep();
    const field = codeField()!;
    expect(field.getAttribute("inputmode")).toBe("numeric");
    expect(field.getAttribute("autocomplete")).toBe("one-time-code");
    expect(field.labels?.[0]?.textContent).toContain("6-digit code");
    expect(host.querySelectorAll(".fork-ai-signin-box")).toHaveLength(6);
  });

  it("speaks Slovenian", () => {
    act(() => root!.render(createElement(ForkAiSignIn, { lang: "sl", onSignedIn })));
    expect(host.textContent).toContain("Za gradnjo se prijavi.");
    expect(button("Nadaljuj z Googlom")).toBeTruthy();
    expect(button("Pošlji mi kodo")).toBeTruthy();
  });
});
