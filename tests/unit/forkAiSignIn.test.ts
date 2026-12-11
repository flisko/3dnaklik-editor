import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_MAIN_SITE_API = "https://3dnaklik.si";
});

import { AiApiError, requestEmailCode, verifyEmailCode } from "@/lib/forkAiClient";
import { codeDigits, openSignInPopup, waitForSession } from "@/lib/forkAiSignIn";
import type { Session } from "@/lib/forkAccount";
import { json } from "./forkAiSupport";

const SESSION: Session = { email: "a@b.si", balances: { free_gpu: 1, paid: 0 }, active: 0 };
const fetchMock = vi.fn();
beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible" }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("codeDigits", () => {
  it("keeps the digits of a pasted code", () => {
    expect(codeDigits("482 913")).toBe("482913");
    expect(codeDigits("Code: 482-913")).toBe("482913");
    expect(codeDigits("48291377")).toBe("482913");
  });
});

describe("openSignInPopup", () => {
  it("opens a centred popup, or a tab when popups are blocked", () => {
    const open = vi.fn().mockReturnValueOnce(null).mockReturnValueOnce(null);
    const win = { open, screenX: 0, screenY: 0, outerWidth: 1440, outerHeight: 900 } as unknown as Window;
    expect(openSignInPopup("google", "en", win)).toEqual({ popup: null, tab: true });
    expect(open.mock.calls[0][0]).toBe("https://3dnaklik.si/en/login/editor?provider=google");
    expect(open.mock.calls[0][2]).toMatch(/^popup,width=480,height=640,left=480,top=130$/);
    expect(open.mock.calls[1]).toEqual(["https://3dnaklik.si/en/login/editor?provider=google", "_blank", "noopener"]);
  });
  it("returns the popup when it opens", () => {
    const popup = {} as Window;
    const win = { open: vi.fn().mockReturnValue(popup), screenX: 0, screenY: 0, outerWidth: 1000, outerHeight: 800 } as unknown as Window;
    expect(openSignInPopup("apple", "sl", win)).toEqual({ popup, tab: false });
  });
});

describe("waitForSession", () => {
  it("reports the session once and stops polling", async () => {
    const load = vi.fn().mockResolvedValueOnce(null).mockResolvedValue(SESSION);
    const onSignedIn = vi.fn();
    waitForSession({ load, onSignedIn, onTimeout: vi.fn() });
    await vi.advanceTimersByTimeAsync(2500 * 4);
    expect(onSignedIn).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledTimes(2);
  });
  it("gives up after ten minutes", async () => {
    const load = vi.fn().mockResolvedValue(null);
    const onTimeout = vi.fn();
    waitForSession({ load, onSignedIn: vi.fn(), onTimeout });
    await vi.advanceTimersByTimeAsync(599_000);
    expect(onTimeout).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    expect(onTimeout).toHaveBeenCalledTimes(1);
    const calls = load.mock.calls.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(load).toHaveBeenCalledTimes(calls);
    expect(onTimeout).toHaveBeenCalledTimes(1);
  });
  it("ignores a failed load", async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(SESSION);
    const onSignedIn = vi.fn();
    waitForSession({ load, onSignedIn, onTimeout: vi.fn() });
    await vi.advanceTimersByTimeAsync(5000);
    expect(onSignedIn).toHaveBeenCalledTimes(1);
  });
  it("stops every timer when cancelled", async () => {
    const load = vi.fn().mockResolvedValue(null);
    const onTimeout = vi.fn();
    const cancel = waitForSession({ load, onSignedIn: vi.fn(), onTimeout });
    cancel();
    await vi.advanceTimersByTimeAsync(60_000);
    window.dispatchEvent(new Event("focus"));
    await vi.advanceTimersByTimeAsync(1000);
    expect(load).not.toHaveBeenCalled();
    expect(onTimeout).not.toHaveBeenCalled();
  });
  it("checks again soon after focus", async () => {
    const load = vi.fn().mockResolvedValue(null);
    const cancel = waitForSession({ load, onSignedIn: vi.fn(), onTimeout: vi.fn() });
    window.dispatchEvent(new Event("focus"));
    await vi.advanceTimersByTimeAsync(300);
    expect(load).toHaveBeenCalledTimes(1);
    cancel();
  });
});

describe("email code calls", () => {
  it("posts the code request and the verify", async () => {
    fetchMock.mockResolvedValueOnce(json({ ok: true })).mockResolvedValueOnce(json({ error: "code_invalid", attemptsLeft: 2 }, 400));
    await expect(requestEmailCode("a@b.si", "sl")).resolves.toEqual({ ok: true });
    expect(fetchMock.mock.calls[0][0]).toBe("https://3dnaklik.si/api/editor/auth/email");
    expect(fetchMock.mock.calls[0][1].credentials).toBe("include");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ email: "a@b.si", locale: "sl" });
    const error = await verifyEmailCode("a@b.si", "482913").catch((e) => e);
    expect(fetchMock.mock.calls[1][0]).toBe("https://3dnaklik.si/api/editor/auth/verify");
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ email: "a@b.si", code: "482913" });
    expect(error).toBeInstanceOf(AiApiError);
    expect(error.code).toBe("code_invalid");
    expect((error.body as { attemptsLeft: number }).attemptsLeft).toBe(2);
  });
});
