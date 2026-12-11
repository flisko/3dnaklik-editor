// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ForkAiComposer } from "@/components/ForkAiComposer";
import { ForkAiDock } from "@/components/ForkAiDock";
import type { Session } from "@/lib/forkAccount";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SESSION: Session = { email: "ana@example.com", balances: { free_gpu: 1, paid: 6 }, active: 0 };

let root: Root | null = null;
let host: HTMLElement;
let onCollapse = vi.fn();
let onClose = vi.fn();
beforeEach(() => {
  onCollapse = vi.fn();
  onClose = vi.fn();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = "";
});

type DockProps = Parameters<typeof ForkAiDock>[0];
function renderDock(props: Partial<DockProps> = {}) {
  const all: DockProps = {
    lang: "en",
    session: SESSION,
    collapsed: false,
    onCollapse,
    onClose,
    closeDisabled: false,
    tabLabel: "AI",
    footer: createElement("p", { className: "the-footer" }, "the footer"),
    children: createElement("p", { className: "the-stream" }, "the stream"),
    ...props,
  };
  act(() => root!.render(createElement(ForkAiDock, all)));
}

const dock = () => host.querySelector<HTMLElement>("aside.fork-ai-dock")!;
const button = (label: string) =>
  [...host.querySelectorAll<HTMLButtonElement>("button")].find((element) => element.getAttribute("aria-label") === label || element.textContent?.trim() === label);
const escape = (target: Element) => {
  const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
};

describe("the AI dock", () => {
  it("is a labelled complementary region", () => {
    renderDock();
    expect(dock().getAttribute("role")).toBe("complementary");
    expect(dock().getAttribute("aria-label")).toBe("Build with AI");
    expect(dock().hidden).toBe(false);
    expect(dock().querySelector("h2")!.textContent).toContain("Build with AI");
    expect(dock().querySelector(".the-stream")).not.toBeNull();
    expect(dock().querySelector(".the-footer")).not.toBeNull();
    // It takes the focus when it opens, as the editor's windows do.
    expect(document.activeElement).toBe(dock());
    act(() => button("Collapse")!.click());
    expect(onCollapse).toHaveBeenCalledWith(true);
    act(() => button("Close Build with AI")!.click());
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("the chip opens the balance popover", () => {
    renderDock();
    const chip = button("Balance: 7 credits")!;
    expect(chip.textContent).toBe("7 credits");
    expect(chip.getAttribute("aria-expanded")).toBe("false");
    expect(dock().textContent).not.toContain("ana@example.com");
    act(() => chip.click());
    expect(chip.getAttribute("aria-expanded")).toBe("true");
    const popover = document.getElementById(chip.getAttribute("aria-controls")!)!;
    expect(popover.textContent).toContain("ana@example.com");
    expect(popover.textContent).toContain("1 credit free (for editable parts), 6 credits bought");
    expect(popover.textContent).toContain("Meshy is paid from bought credits only.");
    expect([...popover.querySelectorAll("a")].map((link) => link.textContent)).toContain("Buy credits");
    // Escape closes the popover first, not the dock; the focus goes back to the chip.
    escape(popover);
    expect(chip.getAttribute("aria-expanded")).toBe("false");
    expect(onClose).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(chip);
    // A click elsewhere closes it too.
    act(() => chip.click());
    act(() => {
      document.body.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    });
    expect(chip.getAttribute("aria-expanded")).toBe("false");
  });

  it("shows no chip while nobody is signed in", () => {
    renderDock({ session: null });
    expect(dock().querySelector("[aria-expanded]")).toBeNull();
    expect(dock().textContent).not.toMatch(/credit/);
  });

  it("collapsed shows only the tab, and the tab expands", () => {
    renderDock();
    act(() => button("Collapse")!.focus());
    renderDock({ collapsed: true, tabLabel: "AI · Building…" });
    // The conversation stays mounted (a sign-in in progress keeps its step), out of sight and out of reach.
    expect(dock().hidden).toBe(true);
    expect(dock().querySelector(".the-stream")).not.toBeNull();
    const tab = host.querySelector<HTMLButtonElement>(".fork-ai-dock-tab")!;
    expect(tab.textContent).toContain("AI · Building…");
    expect(tab.title).toBe("Open Build with AI");
    expect([...host.querySelectorAll("button")].filter((element) => !element.closest("[hidden]"))).toEqual([tab]);
    // Collapsed from inside the dock, the focus lands on the tab, the way back.
    expect(document.activeElement).toBe(tab);
    act(() => tab.click());
    expect(onCollapse).toHaveBeenCalledWith(false);
    renderDock({ collapsed: false });
    expect(host.querySelector(".fork-ai-dock-tab")).toBeNull();
  });

  it("closes on Escape inside it, before the editor sees the key, unless closing is held", () => {
    const editorSaw = vi.fn();
    window.addEventListener("keydown", editorSaw);
    renderDock({ closeDisabled: true });
    expect(button("Close Build with AI")!.disabled).toBe(true);
    escape(dock().querySelector(".the-stream")!);
    expect(onClose).not.toHaveBeenCalled();
    escape(document.body);
    expect(onClose).not.toHaveBeenCalled();
    expect(editorSaw).toHaveBeenCalledTimes(1);
    renderDock({ closeDisabled: false });
    const composing = new KeyboardEvent("keydown", { key: "Escape", isComposing: true, bubbles: true, cancelable: true });
    act(() => {
      dock().dispatchEvent(composing);
    });
    expect(onClose).not.toHaveBeenCalled();
    escape(dock().querySelector(".the-stream")!);
    window.removeEventListener("keydown", editorSaw);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(editorSaw).toHaveBeenCalledTimes(2);
  });
});

describe("the composer", () => {
  type ComposerProps = Parameters<typeof ForkAiComposer>[0];
  function renderComposer(props: Partial<ComposerProps> = {}) {
    const all: ComposerProps = {
      lang: "en",
      engine: "auto",
      onEngine: vi.fn(),
      prompt: "",
      onPrompt: vi.fn(),
      photo: null,
      onPhoto: vi.fn(),
      placeholder: "What do you want to make?",
      onSend: vi.fn(),
      ...props,
    };
    act(() => root!.render(createElement(ForkAiComposer, all)));
    return all;
  }
  const send = () => host.querySelector<HTMLButtonElement>(".fork-ai-send")!;

  it("names the price on Build when it has one, and sends only a usable request", () => {
    renderComposer({ prompt: "ab" });
    expect(send().textContent).toBe("Build");
    expect(send().disabled).toBe(true);
    const props = renderComposer({ prompt: "A wall hook", price: "3 credits" });
    expect(send().textContent).toBe("Build · 3 credits");
    expect(send().disabled).toBe(false);
    act(() => send().click());
    expect(props.onSend).toHaveBeenCalledTimes(1);
    // The click on the button that names the price says so; Enter in the field is no such click.
    expect(props.onSend).toHaveBeenLastCalledWith("button");
    act(() => {
      host.querySelector("textarea")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    });
    expect(props.onSend).toHaveBeenLastCalledWith("key");
    // Enter on the engine switch does not submit the form (implicit submission would "click" the priced Send).
    const radioEnter = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    act(() => {
      host.querySelector('input[type="radio"]')!.dispatchEvent(radioEnter);
    });
    expect(radioEnter.defaultPrevented).toBe(true);
    // A sculpted shape takes at most 400 characters: Build waits, and the field says why.
    renderComposer({ prompt: "x".repeat(401), engine: "mesh" });
    expect(send().disabled).toBe(true);
    expect(host.textContent).toContain("at most 400 characters");
  });

  it("switches the engine with a compact radio group, and Photo opens the file picker", () => {
    const props = renderComposer();
    const radios = [...host.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    expect(radios.map((radio) => radio.value)).toEqual(["auto", "cad", "mesh"]);
    expect(radios.map((radio) => radio.closest("label")!.textContent)).toEqual(["Auto", "Editable part", "Sculpted shape"]);
    act(() => radios[1].click());
    expect(props.onEngine).toHaveBeenCalledWith("cad");
    const picker = host.querySelector<HTMLInputElement>('input[type="file"]')!;
    const opened = vi.fn();
    picker.addEventListener("click", opened);
    act(() => button("Photo or drawing")!.click());
    expect(opened).toHaveBeenCalledTimes(1);
  });

  it("takes a dropped image, and refuses other files", () => {
    const props = renderComposer();
    const area = host.querySelector<HTMLElement>(".fork-ai-composer")!;
    const drop = (file: File) => {
      const event = new Event("drop", { bubbles: true, cancelable: true }) as Event & { dataTransfer: unknown };
      event.dataTransfer = { files: [file], types: ["Files"] };
      act(() => {
        area.dispatchEvent(event);
      });
    };
    drop(new File(["x"], "notes.txt", { type: "text/plain" }));
    expect(props.onPhoto).not.toHaveBeenCalled();
    expect(host.querySelector('[role="alert"]')!.textContent).toContain("Choose a picture file");
    const photo = new File([new Uint8Array([1])], "cat.jpg", { type: "image/jpeg" });
    drop(photo);
    expect(props.onPhoto).toHaveBeenCalledWith(photo);
  });
});
