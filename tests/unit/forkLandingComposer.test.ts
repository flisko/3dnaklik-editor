// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/forkAiConfig", async (original) => ({
  ...(await original<typeof import("@/lib/forkAiConfig")>()),
  aiPanelEnabled: vi.fn(() => true),
}));

import { ForkLandingHero } from "@/components/ForkLanding";
import { ENGINE_STORAGE_KEY, PROMPT_MAX } from "@/lib/forkAiChoices";
import { aiPanelEnabled } from "@/lib/forkAiConfig";
import { PENDING_KEY } from "@/lib/forkAiHandoff";
import { LANDING_COPY } from "@/lib/forkLanding";

/* 3DnaKlik fork: the landing's prompt hands a request to the editor's AI dock (components/ForkLanding.tsx). */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement;
beforeEach(() => {
  vi.mocked(aiPanelEnabled).mockReset().mockReturnValue(true);
  window.localStorage.clear();
  window.sessionStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = "";
});

const form = () => host.querySelector<HTMLFormElement>("form.fl-prompt");
const input = () => host.querySelector<HTMLTextAreaElement>("form.fl-prompt textarea")!;
function type(value: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(input(), value);
    input().dispatchEvent(new Event("input", { bubbles: true }));
  });
}
const submit = () => act(() => void form()!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));

describe("the landing's prompt (3DnaKlik fork)", () => {
  it("hands the prompt over and starts a design", () => {
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    const onCreate = vi.fn();
    act(() => root!.render(createElement(ForkLandingHero, { onCreate })));
    type("a wall hook for a 2 kg bag");
    submit();
    const stored = JSON.parse(window.sessionStorage.getItem(PENDING_KEY)!);
    expect(stored).toEqual({ prompt: "a wall hook for a 2 kg bag", engine: "mesh", at: expect.any(Number) });
    expect(onCreate).toHaveBeenCalledTimes(1);
  });

  const submitEvent = () => {
    const event = new Event("submit", { bubbles: true, cancelable: true });
    act(() => void form()!.dispatchEvent(event));
    return event;
  };
  const stored = () => window.sessionStorage.getItem(PENDING_KEY);

  it("on the static pages stores a valid prompt and lets the browser go on to /?editor=1", () => {
    act(() => root!.render(createElement(ForkLandingHero, { language: "en" })));
    type("a wall hook for a 2 kg bag");
    const event = submitEvent();
    expect(event.defaultPrevented).toBe(false);
    expect(JSON.parse(stored()!).prompt).toBe("a wall hook for a 2 kg bag");
  });

  it("in the app stops the browser and calls onCreate once", () => {
    const onCreate = vi.fn();
    act(() => root!.render(createElement(ForkLandingHero, { onCreate })));
    type("a wall hook for a 2 kg bag");
    expect(submitEvent().defaultPrevented).toBe(true);
    expect(onCreate).toHaveBeenCalledTimes(1);
  });

  it("Enter builds, also where the browser has no requestSubmit (Safari before 16): it clicks Build instead", () => {
    const onCreate = vi.fn();
    act(() => root!.render(createElement(ForkLandingHero, { onCreate })));
    type("a wall hook for a 2 kg bag");
    const enter = () => {
      const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
      act(() => void input().dispatchEvent(event));
      return event;
    };
    expect(enter().defaultPrevented).toBe(true);
    expect(onCreate).toHaveBeenCalledTimes(1);
    const original = Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, "requestSubmit")!;
    Object.defineProperty(HTMLFormElement.prototype, "requestSubmit", { value: undefined, configurable: true, writable: true });
    try {
      window.sessionStorage.clear();
      expect(enter().defaultPrevented).toBe(true);
      expect(onCreate).toHaveBeenCalledTimes(2);
      expect(JSON.parse(stored()!).prompt).toBe("a wall hook for a 2 kg bag");
    } finally {
      Object.defineProperty(HTMLFormElement.prototype, "requestSubmit", original);
    }
  });

  it("opens an empty design for a blank prompt, storing nothing", () => {
    const onCreate = vi.fn();
    act(() => root!.render(createElement(ForkLandingHero, { onCreate })));
    type("   ");
    expect(submitEvent().defaultPrevented).toBe(true);
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(stored()).toBeNull();
    act(() => root!.render(createElement(ForkLandingHero, { language: "en" })));
    expect(submitEvent().defaultPrevented).toBe(false);
    expect(stored()).toBeNull();
  });

  it("refuses a too short prompt with a hint linked to the field, until the text changes", () => {
    const onCreate = vi.fn();
    act(() => root!.render(createElement(ForkLandingHero, { onCreate })));
    input().focus();
    type("hi");
    expect(submitEvent().defaultPrevented).toBe(true);
    expect(stored()).toBeNull();
    expect(onCreate).not.toHaveBeenCalled();
    const hint = host.querySelector<HTMLElement>("[role=status]")!;
    expect(hint.textContent).toBe("Describe it in a few more words.");
    expect(input().getAttribute("aria-describedby")).toBe(hint.id);
    expect(document.activeElement).toBe(input());
    type("hi t");
    expect(host.querySelector("[role=status]")).toBeNull();
    expect(input().getAttribute("aria-describedby")).toBeNull();
  });

  it("refuses an over-long value set directly on the field, and caps the field at PROMPT_MAX", () => {
    const onCreate = vi.fn();
    act(() => root!.render(createElement(ForkLandingHero, { onCreate })));
    expect(input().maxLength).toBe(PROMPT_MAX);
    type("x".repeat(PROMPT_MAX + 1));
    expect(submitEvent().defaultPrevented).toBe(true);
    expect(stored()).toBeNull();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it("never puts the prompt in the address", () => {
    act(() => root!.render(createElement(ForkLandingHero, { onCreate: vi.fn() })));
    const f = form()!;
    expect(f.getAttribute("action")).toBe("/");
    expect(f.method).toBe("get");
    expect(input().getAttribute("name")).toBeNull();
    const fields = [...f.querySelectorAll<HTMLInputElement>("input, textarea, select")].filter((field) => field.getAttribute("name"));
    expect(fields.map((field) => [field.getAttribute("name"), field.value, field.type])).toEqual([["editor", "1", "hidden"]]);
  });

  it("labels the field, in both languages, with the copy", () => {
    for (const language of ["en", "sl"] as const) {
      const html = renderToStaticMarkup(createElement(ForkLandingHero, { language }));
      const copy = LANDING_COPY[language];
      expect(html).toContain(copy.promptLabel);
      expect(html).toContain(copy.promptPlaceholder);
      expect(html).toContain(copy.promptBuild);
      expect(copy.promptShort.length).toBeGreaterThan(0);
      expect(html).toMatch(/<label[^>]*for="([^"]+)"[^>]*>/);
    }
    expect(LANDING_COPY.en.promptLabel).toBe("Describe a part and AI builds it in the editor.");
    expect(LANDING_COPY.en.promptPlaceholder).toBe("e.g. a wall hook for a 2 kg bag");
    expect(LANDING_COPY.en.promptBuild).toBe("Build");
    expect(LANDING_COPY.sl.promptLabel).toBe("Opiši del in AI ga zgradi v urejevalniku.");
    expect(LANDING_COPY.sl.promptPlaceholder).toBe("npr. stenski kavelj za torbo do 2 kg");
    expect(LANDING_COPY.sl.promptBuild).toBe("Zgradi");
  });

  it("is not shown while the AI panel is off", () => {
    vi.mocked(aiPanelEnabled).mockReturnValue(false);
    act(() => root!.render(createElement(ForkLandingHero, { onCreate: vi.fn() })));
    expect(form()).toBeNull();
    expect(host.querySelector(".fl-hero-actions")).not.toBeNull();
  });
});
