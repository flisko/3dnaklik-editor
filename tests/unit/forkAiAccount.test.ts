import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { aiPanelEnabled } from "@/lib/forkAiConfig";
import { buyCreditsUrl, fetchSession, signInUrl, watchSession, type Session } from "@/lib/forkAccount";
import { json } from "./forkAiSupport";

describe("fork AI config", () => {
  it("is on only with the switch at 1 and https, or localhost in development", () => {
    expect(aiPanelEnabled({ panel: "1", api: "https://3dnaklik.si" })).toBe(true);
    expect(aiPanelEnabled({ panel: "0", api: "https://3dnaklik.si" })).toBe(false);
    expect(aiPanelEnabled({ panel: undefined, api: "https://3dnaklik.si" })).toBe(false);
    expect(aiPanelEnabled({ panel: "1", api: "" })).toBe(false);
    expect(aiPanelEnabled({ panel: "1", api: "not a url" })).toBe(false);
    expect(aiPanelEnabled({ panel: "1", api: "http://3dnaklik.si", development: true })).toBe(false);
    expect(aiPanelEnabled({ panel: "1", api: "http://localhost:3001", development: true })).toBe(true);
    expect(aiPanelEnabled({ panel: "1", api: "http://127.0.0.1:3001", development: true })).toBe(true);
    expect(aiPanelEnabled({ panel: "1", api: "http://localhost:3001", development: false })).toBe(false);
  });
});

describe("fork account", () => {
  it("builds fixed URLs: the next value cannot be steered", () => {
    expect(signInUrl("sl")).toMatch(/^(https?:\/\/[^/]*)?\/sl\/login\?next=%2Fsl%2Fapp%2Feditor$/);
    expect(signInUrl("en")).toContain("next=%2Fen%2Fapp%2Feditor");
    expect(buyCreditsUrl("en")).toMatch(/\/en\/account\/credits$/);
  });

  it("answers null on 401 and the session otherwise; other failures throw", async () => {
    const me = { user: { email: "a@b.si" }, balances: { free_gpu: 1, paid: 2 }, active: 0 };
    expect(await fetchSession((async () => json({ error: "unauthorized" }, 401)) as typeof fetch)).toBeNull();
    expect(await fetchSession((async () => json(me)) as typeof fetch)).toEqual({ email: "a@b.si", balances: { free_gpu: 1, paid: 2 }, active: 0 });
    await expect(fetchSession((async () => json({ error: "x" }, 500)) as typeof fetch)).rejects.toMatchObject({ name: "AiApiError", status: 500 });
    await expect(fetchSession((async () => { throw new TypeError("offline"); }) as typeof fetch)).rejects.toMatchObject({ code: "network" });
  });

  describe("watchSession", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      const listeners = new EventTarget();
      vi.stubGlobal("window", Object.assign(listeners, {}));
      vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible" }));
    });
    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    });

    it("debounces by 500 ms and fires only when the email or balances changed", async () => {
      const a: Session = { email: "a@b.si", balances: { free_gpu: 1, paid: 0 }, active: 0 };
      const answers: (Session | null)[] = [a, { ...a, active: 3 }, { ...a, balances: { free_gpu: 0, paid: 5 } }];
      const load = vi.fn(async () => answers.shift() ?? null);
      const onChange = vi.fn();
      const stop = watchSession(onChange, load);
      window.dispatchEvent(new Event("focus"));
      window.dispatchEvent(new Event("focus"));
      document.dispatchEvent(new Event("visibilitychange"));
      await vi.advanceTimersByTimeAsync(499);
      expect(load).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(2);
      expect(load).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledTimes(1);
      window.dispatchEvent(new Event("focus"));
      await vi.advanceTimersByTimeAsync(600);
      expect(onChange).toHaveBeenCalledTimes(1); // only `active` changed
      window.dispatchEvent(new Event("focus"));
      await vi.advanceTimersByTimeAsync(600);
      expect(onChange).toHaveBeenCalledTimes(2);
      stop();
      window.dispatchEvent(new Event("focus"));
      await vi.advanceTimersByTimeAsync(600);
      expect(load).toHaveBeenCalledTimes(3);
    });
  });
});
