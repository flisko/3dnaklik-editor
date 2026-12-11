// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const language = vi.hoisted(() => ({ current: "en" }));
vi.mock("@/lib/useLanguage", () => ({ useLanguage: () => language.current }));
vi.mock("@/lib/forkAiConfig", async (original) => ({
  ...(await original<typeof import("@/lib/forkAiConfig")>()),
  aiPanelEnabled: vi.fn(() => true),
}));
vi.mock("@/lib/forkAiHandoff", async (original) => ({
  ...(await original<typeof import("@/lib/forkAiHandoff")>()),
  openAiPanel: vi.fn(),
}));

import { dismissFrontDoor, ForkAiFrontDoor, frontDoorDismissed, frontDoorDismissedBefore, frontDoorOff, noteFrontDoorDismissed, turnFrontDoorOff } from "@/components/ForkAiFrontDoor";
import { ForkAiToolbarButton } from "@/components/ForkAiToolbarButton";
import { isTypingTarget } from "@/lib/editorKeyTargets";
import { ENGINE_STORAGE_KEY } from "@/lib/forkAiChoices";
import { aiPanelEnabled, OPEN_AI_EVENT } from "@/lib/forkAiConfig";
import { ENGINE_LABELS, ENGINE_LEGEND, FRONT_DOOR_EXAMPLES, FRONT_DOOR_TEXT, PHOTO_ONLY_IMAGES, PRIVACY } from "@/lib/forkAiFrontDoorText";
import { aiDockStore, aiFrontDoorStore, openAiPanel, PENDING_KEY } from "@/lib/forkAiHandoff";
import { aiText } from "@/lib/forkAiStrings";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const OFF_KEY = "3dnaklik.ai.frontDoor.off";
const ONCE_KEY = "3dnaklik.ai.frontDoor.dismissedOnce";
const dismissedKey = (projectId: string) => `3dnaklik.ai.frontDoor.dismissed.${projectId}`;

let root: Root | null = null;
let host: HTMLElement;
beforeEach(() => {
  language.current = "en";
  vi.mocked(aiPanelEnabled).mockReset().mockReturnValue(true);
  vi.mocked(openAiPanel).mockReset();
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
  aiDockStore.set({ open: false, building: false });
  aiFrontDoorStore.set(false);
  vi.unstubAllGlobals();
});

const render = (projectId: string | null = "p1", empty = true) => act(() => root!.render(createElement(ForkAiFrontDoor, { projectId, empty })));
const door = () => host.querySelector<HTMLElement>("section.fork-ai-front-door-card");
const prompt = () => door()!.querySelector<HTMLTextAreaElement>("textarea")!;
const buttonNamed = (name: string) =>
  [...host.querySelectorAll<HTMLButtonElement>("button")].find((element) => element.textContent?.replace("↵", "").trim() === name);
const buildButton = () => door()!.querySelector<HTMLButtonElement>("button[type=submit]")!;

function type(text: string) {
  const area = prompt();
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(area, text);
    area.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

function key(init: KeyboardEventInit & { keyCode?: number }) {
  const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, ...init });
  if (init.keyCode !== undefined) Object.defineProperty(event, "keyCode", { value: init.keyCode });
  act(() => {
    prompt().dispatchEvent(event);
  });
  return event;
}

function click(element: HTMLElement | undefined | null) {
  expect(element).toBeTruthy();
  act(() => element!.click());
}

function choosePhoto(file: File) {
  const input = door()!.querySelector<HTMLInputElement>("input[type=file]")!;
  Object.defineProperty(input, "files", { value: [file], configurable: true });
  act(() => {
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

/** A storage that keeps its values in a map, or one that refuses every call. */
function memoryStorage(refuse = false): Storage {
  const values = new Map<string, string>();
  const guard = () => {
    if (refuse) throw new Error("SecurityError");
  };
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    key: (index: number) => [...values.keys()][index] ?? null,
    getItem: (name: string) => (guard(), values.get(name) ?? null),
    setItem: (name: string, value: string) => (guard(), void values.set(name, value)),
    removeItem: (name: string) => void values.delete(name),
  };
}

describe("the front door on an empty design", () => {
  it("shows on an empty design and hides while the dock is open", () => {
    render();
    const section = door();
    expect(section).toBeTruthy();
    const heading = section!.querySelector("h2")!;
    expect(heading.textContent).toBe("What do you want to make?");
    expect(section!.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(section!.textContent).toContain("Describe it and AI builds it right here, as shapes you can change. Or start from a drawing with sizes, or a photo.");
    expect(prompt().placeholder).toBe("e.g. a case for a Raspberry Pi 4 with a 30 mm fan and a USB-C opening");
    expect(buttonNamed("Photo or drawing")).toBeTruthy();
    expect(buttonNamed("Build")).toBe(buildButton());
    expect(buttonNamed("Or start with an empty design")).toBeTruthy();
    // The overlay lets the canvas and the ribbon through; only the card takes the pointer (forkAiFrontDoor.css).
    expect(host.querySelector(".fork-ai-front-door")?.contains(section)).toBe(true);

    act(() => aiDockStore.set({ open: true }));
    expect(door()).toBeNull();
    act(() => aiDockStore.set({ open: false }));
    expect(door()).toBeTruthy();
  });

  it("renders nothing while the build switches the AI panel off", () => {
    vi.mocked(aiPanelEnabled).mockReturnValue(false);
    render();
    expect(host.innerHTML).toBe("");
  });

  it("never takes the focus, and its field keeps its keys from the editor's shortcuts", () => {
    render();
    expect(document.activeElement).toBe(document.body);
    expect(prompt().hasAttribute("autofocus")).toBe(false);
    expect(isTypingTarget(prompt())).toBe(true);
    // The field is named by the heading's question.
    expect(prompt().getAttribute("aria-labelledby")).toBe(door()!.querySelector("h2")!.id);
  });

  it("offers the engines as a labelled radio group that shares the dock's stored choice", () => {
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    render();
    const group = door()!.querySelector<HTMLElement>("[role=radiogroup]")!;
    expect(group).toBeTruthy();
    expect(group.querySelector("legend")?.textContent).toBe("Engine");
    const radios = [...group.querySelectorAll<HTMLInputElement>("input[type=radio]")];
    expect(radios.map((radio) => radio.closest("label")?.textContent)).toEqual(["Auto", "Editable part", "Sculpted shape"]);
    expect(radios.find((radio) => radio.checked)?.value).toBe("mesh");
    act(() => radios[1].click());
    expect(window.localStorage.getItem(ENGINE_STORAGE_KEY)).toBe("cad");
    type("wall hook");
    click(buildButton());
    expect(openAiPanel).toHaveBeenCalledWith({ prompt: "wall hook", engine: "cad" });
  });

  it("Build hands the request to the dock", () => {
    render();
    expect(buildButton().disabled).toBe(true);
    type("wa");
    expect(buildButton().disabled).toBe(true);
    type("wall hook");
    expect(buildButton().disabled).toBe(false);
    click(buildButton());
    expect(openAiPanel).toHaveBeenCalledTimes(1);
    expect(openAiPanel).toHaveBeenCalledWith({ prompt: "wall hook", engine: "auto" });
  });

  it("a chosen photo goes to the dock at once, with the prompt as is; a file that is no picture does not", () => {
    render();
    type("make it 10 cm tall");
    const photo = new File([new Uint8Array([1, 2, 3])], "vase.jpg", { type: "image/jpeg" });
    choosePhoto(photo);
    expect(openAiPanel).toHaveBeenCalledWith({ prompt: "make it 10 cm tall", engine: "auto", photo });

    vi.mocked(openAiPanel).mockReset();
    choosePhoto(new File(["text"], "notes.txt", { type: "text/plain" }));
    expect(openAiPanel).not.toHaveBeenCalled();
    expect(door()!.querySelector("[role=alert]")?.textContent).toBe("Choose a picture file (JPG, PNG or WebP).");
  });

  it("a chip fills the prompt without sending", () => {
    render();
    const chips = [...door()!.querySelectorAll<HTMLButtonElement>(".fork-ai-front-door-chip")];
    expect(chips.map((chip) => chip.textContent)).toEqual(["Raspberry Pi 4 case", "Wall hook for a 2 kg bag", "Cable clips, 6 mm", "Phone stand"]);
    click(chips[1]);
    expect(prompt().value).toBe("A wall hook that holds a 2 kg bag, with two countersunk screw holes");
    expect(document.activeElement).toBe(prompt());
    expect(openAiPanel).not.toHaveBeenCalled();
  });

  it("Enter sends, Shift+Enter and composition do not", () => {
    render();
    type("wall hook");
    expect(key({ shiftKey: true }).defaultPrevented).toBe(false);
    key({ isComposing: true });
    key({ keyCode: 229 });
    expect(openAiPanel).not.toHaveBeenCalled();
    expect(key({}).defaultPrevented).toBe(true);
    expect(openAiPanel).toHaveBeenCalledTimes(1);
    expect(openAiPanel).toHaveBeenCalledWith({ prompt: "wall hook", engine: "auto" });
    // Too short: Enter adds no line and sends nothing.
    type("ab");
    expect(key({}).defaultPrevented).toBe(true);
    expect(openAiPanel).toHaveBeenCalledTimes(1);
  });

  it("start empty dismisses for this design only", () => {
    render("p1");
    click(buttonNamed("Or start with an empty design"));
    expect(door()).toBeNull();
    expect(window.sessionStorage.getItem(dismissedKey("p1"))).toBe("1");
    expect(window.localStorage.getItem(OFF_KEY)).toBeNull();
    render("p2");
    expect(door()).toBeTruthy();
    render("p1");
    expect(door()).toBeNull();
  });

  // Ruling R13, the spec's anti-goal: it never comes back once the design had a shape, not even when every shape is gone.
  it("never comes back for a design once it had a shape, even when it is empty again", () => {
    render("p1");
    expect(door()).toBeTruthy();
    render("p1", false);
    expect(door()).toBeNull();
    expect(window.sessionStorage.getItem(dismissedKey("p1"))).toBe("1");
    render("p1", true);
    expect(door()).toBeNull();
    // Another design still has it, and a shape is no dismissal: no offer to turn it off for good.
    render("p2", true);
    expect(door()).toBeTruthy();
    expect(buttonNamed("Don't show this again")).toBeUndefined();
    expect(window.localStorage.getItem(ONCE_KEY)).toBeNull();
    // Mounted again (back from the sketch, or the start page), the session still says so.
    act(() => root!.unmount());
    root = createRoot(host);
    render("p1", true);
    expect(host.innerHTML).toBe("");
  });

  it("a design opened with its shapes never shows it, nor after they are all deleted", () => {
    render("p3", false);
    expect(host.innerHTML).toBe("");
    expect(window.sessionStorage.getItem(dismissedKey("p3"))).toBe("1");
    render("p3", true);
    expect(host.innerHTML).toBe("");
  });

  it("keeps it shut for a design that had a shape where storage refuses", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    render("p1", false);
    render("p1", true);
    expect(door()).toBeNull();
    render("p2", true);
    expect(door()).toBeTruthy();
    vi.mocked(Storage.prototype.setItem).mockRestore();
  });

  it("Don't show this again turns it off for good", () => {
    render("p1");
    expect(buttonNamed("Don't show this again")).toBeUndefined();
    click(buttonNamed("Or start with an empty design"));
    expect(window.localStorage.getItem(ONCE_KEY)).toBe("1");
    render("p2");
    click(buttonNamed("Don't show this again"));
    expect(window.localStorage.getItem(OFF_KEY)).toBe("1");
    expect(door()).toBeNull();
    act(() => root!.unmount());
    root = createRoot(host);
    render("p3");
    expect(host.innerHTML).toBe("");
  });

  it("says who processes a request under its composer, as the dock would have", () => {
    render();
    const note = door()!.querySelector(".fork-ai-front-door-privacy")!;
    expect(note.textContent).toContain(PRIVACY.en.before.trim());
    expect(door()!.querySelector("form")!.nextElementSibling).toBe(note);
  });

  it("speaks Slovenian for Slovenian", () => {
    language.current = "sl";
    render();
    expect(door()!.querySelector("h2")!.textContent).toBe("Kaj želiš narediti?");
    expect(door()!.textContent).toContain("Opiši predmet in AI ga zgradi kar tukaj, iz oblik, ki jih lahko spreminjaš. Lahko pa začneš z risbo z merami ali fotografijo.");
    expect(prompt().placeholder).toBe("npr. ohišje za Raspberry Pi 4 s 30 mm ventilatorjem in odprtino za USB-C");
    expect(buttonNamed("Zgradi")).toBeTruthy();
    expect(buttonNamed("Fotografija ali risba")).toBeTruthy();
    expect(buttonNamed("Ali začni s praznim projektom")).toBeTruthy();
    expect(door()!.textContent).toContain("Zahteve AI obdelujeta Anthropic (Claude) in Meshy (3D modeli).");
    const chips = [...door()!.querySelectorAll<HTMLButtonElement>(".fork-ai-front-door-chip")];
    expect(chips.map((chip) => chip.textContent)).toEqual(["Ohišje za Raspberry Pi 4", "Kavelj za torbo do 2 kg", "Sponke za kable, 6 mm", "Stojalo za telefon"]);
    click(chips[3]);
    expect(prompt().value).toBe("Stojalo za telefon pod kotom 60° z režo za polnilni kabel");
    click(buttonNamed("Ali začni s praznim projektom"));
    render("p2");
    expect(buttonNamed("Tega ne prikazuj več")).toBeTruthy();
  });

  // A drag over the plate goes to the editor's own drop (import, shapes from the library), never to the card: over the
  // card, with nobody taking it, the browser would open a dropped image or PDF in place of the editor.
  it("lets a drag through to the editor while it lasts", () => {
    render();
    const card = () => door()!;
    const through = () => card().classList.contains("fork-ai-front-door-drag-through");
    const fire = (type: string, init: MouseEventInit = {}) =>
      act(() => {
        window.dispatchEvent(new MouseEvent(type, { bubbles: true, ...init }));
      });
    expect(through()).toBe(false);
    fire("dragenter");
    expect(through()).toBe(true);
    fire("drop");
    expect(through()).toBe(false);

    fire("dragenter");
    expect(through()).toBe(true);
    fire("dragend");
    expect(through()).toBe(false);

    // Moving between elements inside the page keeps it; leaving the window ends it.
    fire("dragenter");
    fire("dragleave", { relatedTarget: document.body });
    expect(through()).toBe(true);
    fire("dragleave");
    expect(through()).toBe(false);

    // A dragover sets it again (a browser that reports every dragleave without its relatedTarget), and the first
    // pointer move after a drag that ended unseen clears it (no pointer moves are sent during a drag).
    fire("dragover");
    expect(through()).toBe(true);
    fire("pointermove");
    expect(through()).toBe(false);

    const css = readFileSync("apps/web/src/components/forkAiFrontDoor.css", "utf8");
    expect(css).toMatch(/\.fork-ai-front-door-card\.fork-ai-front-door-drag-through \{[^}]*pointer-events: none;/);
  });

  it("takes its drag listeners away when it goes", () => {
    const removed = vi.spyOn(window, "removeEventListener");
    render();
    act(() => root!.unmount());
    root = null;
    const types = removed.mock.calls.map(([type]) => type);
    for (const type of ["dragenter", "dragover", "dragleave", "drop", "dragend", "pointermove"]) expect(types).toContain(type);
    removed.mockRestore();
  });

  it("makes no network request", () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const open = vi.spyOn(XMLHttpRequest.prototype, "open");
    render();
    type("wall hook");
    click(door()!.querySelectorAll<HTMLButtonElement>(".fork-ai-front-door-chip")[0]);
    click(buildButton());
    expect(openAiPanel).toHaveBeenCalledTimes(1);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
    open.mockRestore();
  });

  it("stays shut while the landing's request waits for the dock, and is not left shut by one the dock would refuse", () => {
    window.sessionStorage.setItem(PENDING_KEY, JSON.stringify({ prompt: "wall hook for a bag", engine: "cad", at: Date.now() }));
    render();
    expect(door()).toBeNull();
    // Peeking does not take it: the dock does.
    expect(window.sessionStorage.getItem(PENDING_KEY)).not.toBeNull();
    act(() => aiDockStore.set({ open: true }));
    act(() => aiDockStore.set({ open: false }));
    expect(door()).toBeTruthy();
    act(() => root!.unmount());
    root = createRoot(host);
    window.sessionStorage.setItem(PENDING_KEY, JSON.stringify({ prompt: "hi", engine: "cad", at: Date.now() }));
    render();
    expect(door()).toBeTruthy();
  });

  it("does not import the panel chunk", () => {
    const forbidden = /ForkAiPanel|forkAiClient|forkAccount|forkAiStrings/;
    for (const file of ["apps/web/src/components/ForkAiFrontDoor.tsx", "apps/web/src/lib/forkAiFrontDoorText.ts"]) {
      const imports = [...readFileSync(file, "utf8").matchAll(/^import\s[^;]*?["']([^"']+)["']/gm)].map((match) => match[1]);
      expect(imports.length).toBeGreaterThan(0);
      for (const from of imports) expect(from, `${file} imports ${from}`).not.toMatch(forbidden);
    }
    // Nor through anything it imports: every module the chunk reaches, type-only imports aside (they leave no code).
    const reached = new Set<string>();
    const visit = (file: string) => {
      if (reached.has(file)) return;
      reached.add(file);
      const source = readFileSync(file, "utf8");
      for (const match of source.matchAll(/^import\s+(type\s+)?(?:[^;]*?\s+from\s+)?["']([^"']+)["']/gm)) {
        if (match[1]) continue;
        const from = match[2];
        if (!from.startsWith("@/") && !from.startsWith(".")) continue;
        const base = from.startsWith("@/") ? path.join("apps/web/src", from.slice(2)) : path.join(path.dirname(file), from);
        const resolved = [base, `${base}.ts`, `${base}.tsx`].find((candidate) => /\.(ts|tsx)$/.test(candidate) && existsSync(candidate));
        if (resolved) visit(resolved);
      }
    };
    visit("apps/web/src/components/ForkAiFrontDoor.tsx");
    expect(reached.has("apps/web/src/lib/forkAiHandoff.ts")).toBe(true);
    for (const file of reached) expect(file).not.toMatch(forbidden);
  });

  it("is mounted on an empty design only, in a chunk of its own, and the editor's own hint stays", () => {
    const viewport = readFileSync("apps/web/src/components/WorkplaneViewport.tsx", "utf8");
    expect(viewport).toContain('const ForkAiFrontDoor = forkDynamic(() => import("@/components/ForkAiFrontDoor").then((loaded) => loaded.ForkAiFrontDoor), { ssr: false });');
    expect(viewport).toContain("{!pickOnly && aiPanelEnabled() ? <ForkAiFrontDoor projectId={projectId} empty={shapes.length === 0} /> : null}");
    expect(viewport).toContain('{shapes.length === 0 && !pickOnly ? <p className="workplane-empty-hint">{t("editor.emptyHint")}</p> : null}');
    const css = readFileSync("apps/web/src/components/forkAiFrontDoor.css", "utf8");
    expect(css).toMatch(/\.fork-ai-front-door \{[^}]*pointer-events: none;/);
    expect(css).toMatch(/\.fork-ai-front-door-card \{[^}]*pointer-events: auto;/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
  });

  it("stands on a solid ground of its own at every width, so its words read on a light canvas too (WCAG AA)", () => {
    const css = readFileSync("apps/web/src/components/forkAiFrontDoor.css", "utf8");
    // The card's own rule, outside any media query (those are indented).
    const card = css.match(/\n\.fork-ai-front-door-card \{([^}]*)\}/)![1];
    expect(card).toMatch(/background: #0d0d1a;/);
    expect(card).toMatch(/border: 1px solid var\(--fd-line\);/);
    expect(card).toMatch(/border-radius: 14px;/);
    expect(card).toMatch(/pointer-events: auto;/);
    // The words on that ground: the heading, the subtitle, the privacy line and its link, both links.
    const colours = Object.fromEntries([...css.matchAll(/--fd-([a-z]+): (#[0-9a-f]{6});/g)].map((match) => [match[1], match[2]]));
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: string, b: string) => {
      const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (light + 0.05) / (dark + 0.05);
    };
    for (const name of ["strong", "text", "soft", "muted"]) expect(contrast(colours[name], "#0d0d1a")).toBeGreaterThanOrEqual(4.5);
    for (const selector of ["heading", "subtitle", "privacy", "link", "off"]) {
      const rule = css.match(new RegExp(`\\n\\.fork-ai-front-door-${selector} \\{([^}]*)\\}`))![1];
      expect(rule).toMatch(/color: var\(--fd-(strong|text|soft|muted)\);/);
    }
    // While something is dragged over it, the card still lets it through to the 3D view.
    expect(css).toMatch(/\.fork-ai-front-door-card\.fork-ai-front-door-drag-through \{[^}]*pointer-events: none;/);
  });
});

describe("the front door's memory", () => {
  it("dismisses per design in the session, remembers a first dismissal, and turns off for good", () => {
    const session = memoryStorage();
    const local = memoryStorage();
    expect(frontDoorDismissed(session, "a")).toBe(false);
    dismissFrontDoor(session, "a");
    expect(session.getItem(dismissedKey("a"))).toBe("1");
    expect(frontDoorDismissedBefore(local)).toBe(false);
    noteFrontDoorDismissed(local);
    expect(local.getItem(ONCE_KEY)).toBe("1");
    expect(frontDoorDismissedBefore(local)).toBe(true);
    expect(frontDoorDismissed(session, "a")).toBe(true);
    expect(frontDoorDismissed(session, "b")).toBe(false);
    expect(frontDoorOff(local)).toBe(false);
    turnFrontDoorOff(local);
    expect(local.getItem(OFF_KEY)).toBe("1");
    expect(frontDoorOff(local)).toBe(true);
  });

  it("works without storage, or with one that refuses", () => {
    const refusing = memoryStorage(true);
    expect(() => dismissFrontDoor(refusing, "a")).not.toThrow();
    expect(() => dismissFrontDoor(null, "a")).not.toThrow();
    expect(() => noteFrontDoorDismissed(refusing)).not.toThrow();
    expect(frontDoorDismissedBefore(refusing)).toBe(false);
    expect(() => turnFrontDoorOff(refusing)).not.toThrow();
    expect(frontDoorOff(refusing)).toBe(false);
    expect(frontDoorOff(null)).toBe(false);
    expect(frontDoorDismissed(refusing, "a")).toBe(false);
  });
});

describe("the front door's words", () => {
  it("has every string in English and Slovenian, the Slovenian informal", () => {
    expect(Object.keys(FRONT_DOOR_TEXT.sl).sort()).toEqual(Object.keys(FRONT_DOOR_TEXT.en).sort());
    expect(FRONT_DOOR_EXAMPLES.en).toHaveLength(4);
    expect(FRONT_DOOR_EXAMPLES.sl).toHaveLength(4);
    const sl = [
      ...Object.values(FRONT_DOOR_TEXT.sl),
      ...FRONT_DOOR_EXAMPLES.sl.flatMap((example) => [example.label, example.prompt]),
      ...Object.values(ENGINE_LABELS.sl),
      ENGINE_LEGEND.sl,
      PHOTO_ONLY_IMAGES.sl,
      PRIVACY.sl.before,
      PRIVACY.sl.link,
    ];
    for (const line of sl) {
      expect(line.trim()).not.toBe("");
      expect(line).not.toMatch(/\b(dobite|izberite|poskusite|prijavite|kliknite|kupite|ste|opišite|začnite|želite)\b/i);
      expect(line).not.toMatch(/(^|[^\p{L}])(vaš\p{L}*|vam|vas)(?!\p{L})/iu);
    }
  });

  it("is the one source of the engine names and the privacy line the panel says too", () => {
    for (const lang of ["en", "sl"] as const) {
      const text = aiText(lang);
      expect(text.engines.auto[0]).toBe(ENGINE_LABELS[lang].auto);
      expect(text.engines.cad[0]).toBe(ENGINE_LABELS[lang].cad);
      expect(text.engines.mesh[0]).toBe(ENGINE_LABELS[lang].mesh);
      expect(text.engine).toBe(ENGINE_LEGEND[lang]);
      expect(text.privacyBefore).toBe(PRIVACY[lang].before);
      expect(text.privacyLink).toBe(PRIVACY[lang].link);
      expect(text.photoOnlyImages).toBe(PHOTO_ONLY_IMAGES[lang]);
    }
    const strings = readFileSync("apps/web/src/lib/forkAiStrings.ts", "utf8");
    for (const copy of ['"Editable part"', '"Urejljiv del"', '"Sculpted shape"', '"Oblikovan model"', "AI requests are processed", "Zahteve AI obdelujeta", "function aiLang", "function privacyUrl"]) {
      expect(strings).not.toContain(copy);
    }
  });
});

describe("the toolbar's Build with AI button", () => {
  const pill = () => host.querySelector<HTMLButtonElement>("button");

  it("reads Build with AI, with the full name for screen readers when it is shortened to AI", () => {
    act(() => root!.render(createElement(ForkAiToolbarButton)));
    const button = pill()!;
    expect(button.getAttribute("aria-label")).toBe("Build with AI");
    expect(button.textContent).toContain("Build with AI");
    expect(button.querySelector(".fork-ai-toolbar-pill-long")?.textContent).toBe("Build with AI");
    expect(button.querySelector(".fork-ai-toolbar-pill-short")?.textContent).toBe("AI");
    const opened = vi.fn();
    window.addEventListener(OPEN_AI_EVENT, opened);
    act(() => button.click());
    window.removeEventListener(OPEN_AI_EVENT, opened);
    expect(opened).toHaveBeenCalledTimes(1);
    const css = readFileSync("apps/web/src/components/forkAiToolbarButton.css", "utf8");
    expect(css).toMatch(/@media \(max-width: 1100px\) \{[^}]*\.fork-ai-toolbar-pill-long \{\s*display: none;/);
  });

  it("stays in reach on a narrow screen: it floats at the bottom right as a 44 px target, and gives way to the dock, its tab and the front door", () => {
    act(() => root!.render(createElement(ForkAiToolbarButton)));
    const button = pill()!;
    expect(button.getAttribute("type")).toBe("button");
    expect(button.getAttribute("aria-label")).toBe("Build with AI");
    // Nothing else on screen leads to AI: the pill shows at every width.
    expect(button.hasAttribute("data-ai-elsewhere")).toBe(false);
    // The dock, open or folded into its tab, is the way in while it is there.
    act(() => aiDockStore.set({ open: true }));
    expect(pill()!.hasAttribute("data-ai-elsewhere")).toBe(true);
    act(() => aiDockStore.set({ open: false }));
    expect(pill()!.hasAttribute("data-ai-elsewhere")).toBe(false);
    // So is the front door, while it is on screen.
    act(() => aiFrontDoorStore.set(true));
    expect(pill()!.hasAttribute("data-ai-elsewhere")).toBe(true);
    act(() => aiFrontDoorStore.set(false));
    expect(pill()!.hasAttribute("data-ai-elsewhere")).toBe(false);

    const css = readFileSync("apps/web/src/components/forkAiToolbarButton.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const narrow = css.match(/@media \(max-width: 900px\) \{([\s\S]*?)\n\}/)![1];
    const floating = narrow.match(/\n  \.fork-ai-toolbar-pill \{([^}]*)\}/)![1];
    expect(floating).toMatch(/position: fixed;/);
    expect(floating).toMatch(/bottom: calc\(var\(--editor-footer-height\) \+ \d+px \+ env\(safe-area-inset-bottom, 0px\)\);/);
    expect(floating).toMatch(/right: calc\(\d+px \+ env\(safe-area-inset-right, 0px\)\);/);
    expect(floating).toMatch(/min-width: 44px;/);
    expect(floating).toMatch(/height: 44px;/);
    expect(narrow).toMatch(/\.fork-ai-toolbar-pill\[data-ai-elsewhere\] \{\s*display: none;\s*\}/);
    // A shape's panel fills the right side down to the footer there: the pill gives way to it, in a rule of its own.
    expect(narrow).toMatch(/\n  \.layerling-editor:has\(\.shape-inspector:not\(\.minimized\)\) \.fork-ai-toolbar-pill \{\s*display: none;\s*\}/);
    // Wide, it stays in the row whatever else is on screen.
    expect(css.replace(narrow, "")).not.toContain("data-ai-elsewhere");
    // The floating rule comes after the 1100 px one, so its padding wins; its break is the dock's bottom sheet's.
    expect(css.indexOf("@media (max-width: 900px)")).toBeGreaterThan(css.indexOf("@media (max-width: 1100px)"));
    expect(readFileSync("apps/web/src/components/forkAiPanel.css", "utf8")).toMatch(/@media \(max-width: 900px\) \{\s*\.fork-ai-dock \{/);
  });

  it("knows the front door is on screen from the front door itself, and stays clear of the panel's code", () => {
    render();
    expect(door()).toBeTruthy();
    expect(aiFrontDoorStore.get()).toBe(true);
    act(() => buttonNamed("Or start with an empty design")!.click());
    expect(door()).toBeNull();
    expect(aiFrontDoorStore.get()).toBe(false);
    act(() => root!.unmount());
    root = createRoot(host);
    render("p2");
    expect(aiFrontDoorStore.get()).toBe(true);
    // A shape: the door goes, and says so.
    render("p2", false);
    expect(aiFrontDoorStore.get()).toBe(false);
    render("p3");
    expect(aiFrontDoorStore.get()).toBe(true);
    act(() => root!.unmount());
    root = null;
    expect(aiFrontDoorStore.get()).toBe(false);
    const imports = [...readFileSync("apps/web/src/components/ForkAiToolbarButton.tsx", "utf8").matchAll(/^import\s[^;]*?["']([^"']+)["']/gm)].map((match) => match[1]);
    for (const from of imports) expect(from).not.toMatch(/ForkAiPanel|ForkAiDock|forkAiClient|forkAccount|forkAiStrings/);
  });

  it("says it in Slovenian, and is not there while the build switches the panel off", () => {
    language.current = "sl";
    act(() => root!.render(createElement(ForkAiToolbarButton)));
    expect(pill()!.getAttribute("aria-label")).toBe("Gradnja z AI");
    expect(pill()!.querySelector(".fork-ai-toolbar-pill-long")?.textContent).toBe("Gradnja z AI");
    vi.mocked(aiPanelEnabled).mockReturnValue(false);
    act(() => root!.render(createElement(ForkAiToolbarButton, { key: "again" })));
    expect(host.innerHTML).toBe("");
  });
});
