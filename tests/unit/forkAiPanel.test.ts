// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/forkAccount", () => ({
  fetchSession: vi.fn(),
  watchSession: vi.fn(() => () => undefined),
  buyCreditsUrl: (lang: string) => `https://3dnaklik.si/${lang}/credits`,
}));
// The sign-in view has its own tests (forkAiSignIn.view.test.ts): here it only hands a session on.
const signIn = vi.hoisted(() => ({ props: null as null | { lang: string; onSignedIn: (session: unknown) => void } }));
vi.mock("@/components/ForkAiSignIn", async () => {
  const { createElement } = await import("react");
  return {
    ForkAiSignIn: (props: { lang: string; onSignedIn: (session: unknown) => void }) => {
      signIn.props = props;
      return createElement("div", { className: "sign-in-mock" }, "Sign in to build it.");
    },
  };
});
vi.mock("@/lib/forkAiClient", async (original) => ({
  ...(await original<typeof import("@/lib/forkAiClient")>()),
  getPricing: vi.fn(),
  routePrompt: vi.fn(),
  routePicture: vi.fn(),
  createGeneration: vi.fn(),
  finishBuild: vi.fn(),
  pollGeneration: vi.fn(),
  uploadPhoto: vi.fn(),
  printGeneration: vi.fn(),
  downloadGenerationFile: vi.fn(),
}));
vi.mock("@/lib/forkAiAgent", () => ({ runBuild: vi.fn() }));
// The real stream lines, counted: the ticking timer must not rebuild them (and every picture's URL) each second.
vi.mock("@/lib/forkAiStream", async (original) => {
  const actual = await original<typeof import("@/lib/forkAiStream")>();
  return { ...actual, streamLines: vi.fn(actual.streamLines) };
});
vi.mock("@/lib/forkEditorCommands", () => ({ runEditorCommand: vi.fn(), registerCommandRunner: vi.fn() }));

import { ForkAiBuildView, type BuildState } from "@/components/ForkAiBuildView";
import { ForkAiEarlierRun } from "@/components/ForkAiConversation";
import { ForkAiPanel } from "@/components/ForkAiPanel";
import { ForkAiMeshView, useAiMesh, type MeshState } from "@/components/ForkAiMeshView";
import { fetchSession, watchSession } from "@/lib/forkAccount";
import { runBuild } from "@/lib/forkAiAgent";
import { ENGINE_STORAGE_KEY } from "@/lib/forkAiChoices";
import { AiApiError, createGeneration, downloadGenerationFile, finishBuild, getPricing, pollGeneration, routePicture, routePrompt, uploadPhoto } from "@/lib/forkAiClient";
import { runEditorCommand } from "@/lib/forkEditorCommands";
import { CLEAR_SELECTION_EVENT, FIT_VIEW_EVENT, OPEN_AI_EVENT, OPEN_EXPORT_EVENT } from "@/lib/forkAiConfig";
import { aiDockStore, openAiPanel, PENDING_KEY } from "@/lib/forkAiHandoff";
import { resetAiResumeForTests } from "@/lib/forkAiResume";
import { aiRunActive } from "@/lib/forkAiRunFlag";
import { streamLines } from "@/lib/forkAiStream";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SESSION = { email: "ana@example.com", balances: { free_gpu: 15, paid: 0 }, active: 0 };
const PRICES = { "claude.editor_build": 3, "meshy.text_preview": 4, "meshy.text_refine": 15, "meshy.image_to_3d": 20, meshy: { available: true } };

let root: Root | null = null;
let host: HTMLElement;
beforeEach(() => {
  vi.mocked(fetchSession).mockReset().mockResolvedValue(SESSION);
  vi.mocked(getPricing).mockReset().mockResolvedValue(PRICES);
  vi.mocked(routePrompt).mockReset().mockResolvedValue({ route: "cad", reason: "It needs exact holes.", refinedPrompt: "Wall bracket, 60 mm wide, two countersunk holes" });
  vi.mocked(routePicture).mockReset().mockResolvedValue(null);
  vi.mocked(runBuild).mockReset().mockResolvedValue(undefined);
  vi.mocked(createGeneration).mockReset();
  vi.mocked(uploadPhoto).mockReset();
  vi.mocked(pollGeneration).mockReset();
  vi.mocked(downloadGenerationFile).mockReset().mockResolvedValue({ bytes: new Uint8Array([1, 2, 3]).buffer, fileName: "model.stl" });
  vi.mocked(runEditorCommand).mockReset().mockResolvedValue({});
  vi.mocked(watchSession).mockClear();
  signIn.props = null;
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
  resetAiResumeForTests();
  aiDockStore.set({ open: false, building: false });
});

const flush = async () => {
  await act(async () => {
    for (let index = 0; index < 5; index += 1) await Promise.resolve();
  });
};

async function openPanel() {
  act(() => root!.render(createElement(ForkAiPanel)));
  expect(document.querySelector(".fork-ai-dock")).toBeNull();
  act(() => {
    window.dispatchEvent(new Event(OPEN_AI_EVENT));
  });
  await flush();
}

const panel = () => document.querySelector<HTMLElement>(".fork-ai-dock")!;
const composer = () => panel().querySelector<HTMLTextAreaElement>(".fork-ai-composer textarea");
const tab = () => document.querySelector<HTMLButtonElement>(".fork-ai-dock-tab");
const button = (label: string | RegExp) =>
  [...panel().querySelectorAll<HTMLButtonElement>("button")].find((element) => (typeof label === "string" ? element.textContent?.trim() === label : label.test(element.textContent ?? "")));
/** The composer's Build: it sends the request; the click that spends names its price on the card that follows. */
const send = () => panel().querySelector<HTMLButtonElement>(".fork-ai-send")!;
/** Picks a way on the card that names the price (it starts nothing). */
const pickWay = (value: string) => act(() => panel().querySelector<HTMLInputElement>(`.fork-ai-choice input[type="radio"][value="${value}"]`)!.click());

function type(text: string) {
  const area = composer()!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(area, text);
    area.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function click(element: HTMLElement | undefined) {
  expect(element).toBeTruthy();
  act(() => element!.click());
  await flush();
}

describe("the AI panel", () => {
  it("contacts 3dnaklik.si only once opened; signed out, it says what it does and asks for a request first", async () => {
    vi.mocked(fetchSession).mockResolvedValue(null);
    act(() => root!.render(createElement(ForkAiPanel)));
    expect(fetchSession).not.toHaveBeenCalled();
    expect(aiDockStore.get()).toEqual({ open: false, building: false });
    act(() => {
      window.dispatchEvent(new Event(OPEN_AI_EVENT));
    });
    await flush();
    expect(fetchSession).toHaveBeenCalledTimes(1);
    expect(getPricing).not.toHaveBeenCalled();
    expect(aiDockStore.get()).toEqual({ open: true, building: false });
    expect(panel().textContent).toContain("Sign up and get 15 free credits.");
    expect(panel().textContent).toContain("Anthropic");
    expect(panel().textContent).toContain("Meshy");
    expect(composer()!.placeholder).toBe("What do you want to make?");
    // The sign-in comes with the first request, which it keeps.
    expect(panel().querySelector(".sign-in-mock")).toBeNull();
    // A sign-in that finishes elsewhere (a popup left open, an email link) is noticed on focus.
    expect(watchSession).toHaveBeenCalled();
    // No chip without an account, and the old new-tab sign-in is gone.
    expect(panel().querySelector("[aria-expanded]")).toBeNull();
    expect(panel().querySelector('a[href*="login"]')).toBeNull();
  });

  it("shows the account and the prices from the price book, and names the price on the button that spends it", async () => {
    await openPanel();
    const chip = panel().querySelector<HTMLButtonElement>("[aria-expanded]")!;
    expect(chip.textContent).toBe("15 credits");
    act(() => chip.click());
    expect(panel().textContent).toContain("ana@example.com");
    type("A wall bracket 60 mm wide with two countersunk screw holes");
    await click(send());
    expect(routePrompt).toHaveBeenCalledWith("A wall bracket 60 mm wide with two countersunk screw holes", "en");
    // The request is a bubble of the conversation, and the composer is empty again.
    expect(panel().querySelector(".fork-ai-bubble")!.textContent).toBe("A wall bracket 60 mm wide with two countersunk screw holes");
    expect(composer()!.value).toBe("");
    const text = panel().textContent ?? "";
    expect(text).toContain("Suggested");
    expect(text).toContain("It needs exact holes.");
    expect(text).toContain("3 credits");
    // The mesh way: the preview now, and the total with the detail.
    expect(text).toContain("4 credits");
    expect(text).toContain("19 credits");
    expect(button("Build · 3 credits")).toBeTruthy();
    expect(button("Build · 3 credits")!.disabled).toBe(false);
    // Meshy is paid from bought credits only: 15 free credits do not make a preview.
    const mesh = panel().querySelector<HTMLInputElement>('input[name="fork-ai-choice"][value="mesh"]')!;
    act(() => mesh.click());
    expect(button("Make a preview · 4 credits")!.disabled).toBe(true);
    expect(panel().textContent).toContain("Not enough credits");
    expect(panel().textContent).toContain("bought credits");
  });

  it("offers both ways with none chosen when the router has no suggestion", async () => {
    vi.mocked(routePrompt).mockResolvedValue({ route: null, reason: "", refinedPrompt: "a thing" });
    await openPanel();
    type("a thing to print");
    await click(send());
    expect(panel().querySelectorAll('input[name="fork-ai-choice"]')).toHaveLength(2);
    expect(panel().querySelector('input[name="fork-ai-choice"]:checked')).toBeNull();
    expect(button("Continue")!.disabled).toBe(true);
  });

  it("a build clears the selection after each change and stops fitting once the visitor moves the view", async () => {
    const stage = document.createElement("div");
    stage.className = "workplane-stage";
    const canvas = document.createElement("canvas");
    stage.appendChild(canvas);
    document.body.appendChild(stage);
    const clears = vi.fn();
    const fits = vi.fn();
    window.addEventListener(CLEAR_SELECTION_EVENT, clears);
    window.addEventListener(FIT_VIEW_EVENT, fits);
    const call = (id: string) => ({ id, name: "create_shape", input: {} });
    const changed = (id: string) => ({ type: "step" as const, phase: "end" as const, call: call(id), result: { toolUseId: id, ok: true, content: "{}", mutated: true } });
    let emit: ((event: Parameters<Parameters<typeof runBuild>[0]["onEvent"]>[0]) => void) | null = null;
    let finish: (() => void) | null = null;
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
      emit = onEvent;
      return new Promise((resolve) => { finish = () => resolve(); });
    });
    try {
      await openPanel();
      type("A wall bracket");
      await click(send());
      await click(button("Build · 3 credits"));
      act(() => { emit!(changed("a")); emit!(changed("b")); emit!(changed("c")); });
      expect(clears).toHaveBeenCalledTimes(3);
      expect(fits).toHaveBeenCalledTimes(3);
      canvas.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      act(() => emit!(changed("d")));
      expect(clears).toHaveBeenCalledTimes(4);
      expect(fits).toHaveBeenCalledTimes(3);
      act(() => emit!({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "Ready." }));
      expect(clears).toHaveBeenCalledTimes(5);
      expect(fits).toHaveBeenCalledTimes(3);
      act(() => finish!());
      await flush();
    } finally {
      window.removeEventListener(CLEAR_SELECTION_EVENT, clears);
      window.removeEventListener(FIT_VIEW_EVENT, fits);
      stage.remove();
    }
  });

  it("the visitor's camera only matters to the build it moved it in: after an error or Stop the next build fits again", async () => {
    const stage = document.createElement("div");
    stage.className = "workplane-stage";
    const canvas = document.createElement("canvas");
    stage.appendChild(canvas);
    document.body.appendChild(stage);
    const fits = vi.fn();
    window.addEventListener(FIT_VIEW_EVENT, fits);
    const changed = (id: string) => ({ type: "step" as const, phase: "end" as const, call: { id, name: "create_shape", input: {} }, result: { toolUseId: id, ok: true, content: "{}", mutated: true } });
    type Emit = Parameters<Parameters<typeof runBuild>[0]["onEvent"]>[0];
    let emit: ((event: Emit) => void) | null = null;
    let finish: (() => void) | null = null;
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
      emit = onEvent;
      return new Promise((resolve) => { finish = () => resolve(); });
    });
    try {
      await openPanel();
      type("A wall bracket");
      await click(send());
      await click(button("Build · 3 credits"));
      canvas.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      act(() => emit!(changed("a")));
      expect(fits).toHaveBeenCalledTimes(0);
      act(() => emit!({ type: "error", code: "network" }));
      act(() => finish!());
      await flush();
      // The build is over: touching the canvas now is nobody's business, and the next build starts fresh.
      canvas.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      type("A wall bracket");
      await click(send());
      await click(button("Build · 3 credits"));
      act(() => emit!(changed("b")));
      expect(fits).toHaveBeenCalledTimes(1);
      // Stop: the abort ends the build, and the listeners with it.
      canvas.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      act(() => emit!(changed("c")));
      expect(fits).toHaveBeenCalledTimes(1);
      await click(button("Stop"));
      act(() => emit!({ type: "done", status: "cancelled", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "" }));
      act(() => finish!());
      await flush();
      canvas.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      type("A wall bracket");
      await click(send());
      await click(button("Build · 3 credits"));
      act(() => emit!(changed("d")));
      expect(fits).toHaveBeenCalledTimes(2);
      act(() => finish!());
      await flush();
    } finally {
      window.removeEventListener(FIT_VIEW_EVENT, fits);
      stage.remove();
    }
  });

  it("keeps Stop in sight while Claude builds, then says what it cost and opens the export window for the print", async () => {
    let finish: (() => void) | null = null;
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
      onEvent({ type: "turn", seq: 1, text: "I'll start with the plate." });
      onEvent({ type: "step", phase: "start", call: { id: "c1", name: "create_shape", input: { kind: "box", width: 60, depth: 20, height: 4 } } });
      onEvent({ type: "step", phase: "end", call: { id: "c1", name: "create_shape", input: { kind: "box", width: 60, depth: 20, height: 4 } }, result: { toolUseId: "c1", ok: true, content: "{}", mutated: true } });
      return new Promise((resolve) => {
        finish = () => {
          onEvent({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "The bracket is ready." });
          resolve();
        };
      });
    });
    await openPanel();
    type("A wall bracket");
    await click(send());
    await click(button("Build · 3 credits"));
    expect(runBuild).toHaveBeenCalledTimes(1);
    expect(vi.mocked(runBuild).mock.calls[0][0].prompt).toBe("Wall bracket, 60 mm wide, two countersunk holes");
    expect(button("Stop")).toBeTruthy();
    // While it builds the composer gives way, the dock cannot be closed (only collapsed), and the front door knows.
    expect(composer()).toBeNull();
    expect(panel().querySelector<HTMLButtonElement>('button[aria-label="Close Build with AI"]')!.disabled).toBe(true);
    expect(aiDockStore.get()).toEqual({ open: true, building: true });
    expect(panel().querySelector('[aria-live="polite"]')!.textContent).toContain("Added a box 60 × 20 × 4 mm");
    expect(panel().textContent).toContain("I'll start with the plate.");
    expect(panel().textContent).toContain("Ctrl+Z");
    act(() => finish!());
    await flush();
    expect(button("Stop")).toBeUndefined();
    expect(panel().textContent).toContain("The bracket is ready.");
    expect(panel().textContent).toContain("Used 3 credits");
    expect(panel().textContent).toContain("12 credits");
    // The print check takes the whole design: without ids it would check the last shape the build left selected.
    vi.mocked(runEditorCommand).mockImplementation(async (action) => (action === "list_objects" ? { objects: [{ id: "plate" }, { id: "hole" }] } : { scope: "ids", overhangs: { areaMm2: 0 } }));
    await click(button("Check for printing"));
    await flush();
    expect(runEditorCommand).toHaveBeenCalledWith("check_print", { ids: ["plate", "hole"] }, expect.anything());
    expect(panel().textContent).toContain("No printing problems found.");
    vi.mocked(runEditorCommand).mockReset().mockResolvedValue({});
    const opened = vi.fn();
    window.addEventListener(OPEN_EXPORT_EVENT, opened);
    expect(aiDockStore.get()).toEqual({ open: true, building: false });
    await click(button("Order a print"));
    window.removeEventListener(OPEN_EXPORT_EVENT, opened);
    expect(opened).toHaveBeenCalledTimes(1);
    // The export window takes the spot: the conversation folds into its tab.
    expect(panel().hidden).toBe(true);
    expect(tab()).not.toBeNull();
  });

  it("offers to stop a build that is still open when the start is refused, says what that cost, then starts again for the named price", async () => {
    vi.mocked(finishBuild).mockReset().mockResolvedValue({ buildId: "open-1", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 } });
    vi.mocked(runBuild)
      .mockImplementationOnce(async ({ onEvent }) => onEvent({ type: "error", code: "build_active", activeBuildId: "open-1" }))
      .mockImplementationOnce(async ({ onEvent }) => onEvent({ type: "done", status: "done", charged: true, balances: { free_gpu: 9, paid: 0 }, text: "Done." }));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    // The engine is fixed and the price known: the composer's Send names it and is the priced click (ruling R6).
    expect(send().textContent).toBe("Build · 3 credits");
    await click(send());
    expect(panel().querySelector(".fork-ai-error")!.textContent).toContain("A build is already running.");
    await click(button("Stop it"));
    expect(finishBuild).toHaveBeenCalledWith("open-1", "cancelled");
    // The server charged it (geometry had been built): that is what the panel says, and the balance follows.
    expect(panel().textContent).toContain("Stopped. 3 credits used.");
    expect(panel().textContent).toContain("12 credits");
    await click(button("Build · 3 credits"));
    expect(runBuild).toHaveBeenCalledTimes(2);
    expect(vi.mocked(runBuild).mock.calls[1][0].prompt).toBe("A wall bracket");
    expect(panel().textContent).toContain("Used 3 credits · 9 left");
  });

  it("says what a failed build cost from the server's answer, never assuming a refund", async () => {
    vi.mocked(runBuild).mockImplementation(async ({ onEvent }) => onEvent({ type: "error", code: "network", charged: true, balances: { free_gpu: 12, paid: 0 } }));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    expect(panel().textContent).toContain("Check your connection");
    expect(panel().textContent).toContain("Used 3 credits.");
    expect(panel().textContent).toContain("12 credits");
  });

  it("remembers the engine choice, and an explicit choice skips the router", async () => {
    await openPanel();
    const cad = panel().querySelector<HTMLInputElement>('.fork-ai-composer input[type="radio"][value="cad"]')!;
    act(() => cad.click());
    expect(window.localStorage.getItem(ENGINE_STORAGE_KEY)).toBe("cad");
    type("A wall bracket");
    expect(send().textContent).toBe("Build · 3 credits");
    await click(send());
    expect(routePrompt).not.toHaveBeenCalled();
    expect(runBuild).toHaveBeenCalledTimes(1);

    // A new editor visit starts from the stored choice.
    act(() => root!.unmount());
    root = createRoot(host);
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    await openPanel();
    expect(panel().querySelector<HTMLInputElement>('.fork-ai-composer input[type="radio"][value="mesh"]')!.checked).toBe(true);
    type("A small dragon figurine");
    await click(send());
    expect(routePrompt).not.toHaveBeenCalled();
    expect(button("Make a preview · 4 credits")).toBeTruthy();
  });

  it("makes a Meshy preview, then adds detail for its named price, the refined model replacing the preview", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 15, paid: 30 } });
    vi.mocked(createGeneration)
      .mockResolvedValueOnce({ generation: { id: "g1", status: "queued" }, balances: { free_gpu: 15, paid: 26 } })
      .mockResolvedValueOnce({ generation: { id: "g2", status: "queued" }, balances: { free_gpu: 15, paid: 11 } });
    vi.mocked(pollGeneration).mockImplementation(async (id) => ({ id, status: "done", formats: ["glb", "stl"] }));
    vi.mocked(runEditorCommand).mockImplementation(async (action) => (action === "import_file" ? { imported: [{ id: vi.mocked(runEditorCommand).mock.calls.length === 1 ? "preview-body" : "refined-body" }] } : {}));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    await openPanel();
    type("A small dragon figurine");
    expect(send().textContent).toBe("Make a preview · 4 credits");
    await click(send());
    expect(createGeneration).toHaveBeenLastCalledWith({ engine: "meshy", mode: "text_preview", prompt: "A small dragon figurine" });
    await flush();
    expect(vi.mocked(runEditorCommand).mock.calls[0][0]).toBe("import_file");
    expect(panel().textContent).toContain("The preview is in your design.");
    // The balance follows the server's answer: 15 free and 26 bought.
    expect(panel().querySelector("[aria-expanded]")!.textContent).toBe("41 credits");
    expect(button("Use this one")).toBeTruthy();
    // Ruling 25: no colour is promised, since the editor imports the shape only; the coloured model stays in AI Studio.
    expect(panel().textContent).toContain("Meshy refines the shape. The coloured version stays in AI Studio on 3dnaklik.si: the editor imports the shape only.");
    expect(button(/colour/i)).toBeUndefined();
    await click(button("Add detail · 15 credits"));
    await flush();
    expect(createGeneration).toHaveBeenLastCalledWith({ engine: "meshy", mode: "text_refine", parentId: "g1", prompt: "A small dragon figurine" });
    expect(runEditorCommand).toHaveBeenCalledWith("delete_objects", { ids: ["preview-body"] }, expect.anything());
    expect(panel().textContent).toContain("The model is in your design.");
    expect(button("Order a print")).toBeTruthy();
  });

  it("builds a drawing as an editable part: Auto offers both ways for a picture, and the build gets it with the words", async () => {
    await openPanel();
    const input = panel().querySelector<HTMLInputElement>('input[type="file"]')!;
    const drawing = new File([new Uint8Array([1])], "bracket.png", { type: "image/png" });
    Object.defineProperty(input, "files", { value: [drawing], configurable: true });
    URL.createObjectURL = vi.fn(() => "blob:drawing");
    URL.revokeObjectURL = vi.fn();
    act(() => {
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    // A picture without words can go: it is built as drawn.
    await click(send());
    expect(routePrompt).not.toHaveBeenCalled();
    expect(routePicture).toHaveBeenCalledWith(drawing, "", "en");
    expect(panel().textContent).toContain("Build an editable part from the picture");
    expect(panel().textContent).toContain("Make a 3D model of the photo");
    // The router did not look at it (an older backend): neither is chosen for the visitor, and nothing is spent until one is picked and its priced button clicked.
    expect(panel().querySelector<HTMLInputElement>('.fork-ai-choice input[type="radio"]:checked')).toBeNull();
    expect(panel().querySelectorAll(".fork-ai-option-photo")).toHaveLength(1);
    pickWay("cad");
    await click(button("Build · 3 credits"));
    expect(runBuild).toHaveBeenCalledWith(expect.objectContaining({ prompt: "Build the part in the picture, to every size written on it.", photo: drawing }));
  });

  it("suggests the editable part for a photo of one, asks for the size that sets its scale, and sends it with the build", async () => {
    vi.mocked(routePicture).mockResolvedValue({ route: "cad", reason: "A clip with two holes.", refinedPrompt: "", photo: true, measure: "How long is the clip, in mm?" });
    await openPanel();
    const input = panel().querySelector<HTMLInputElement>('input[type="file"]')!;
    const photo = new File([new Uint8Array([1])], "clip.jpg", { type: "image/jpeg" });
    Object.defineProperty(input, "files", { value: [photo], configurable: true });
    URL.createObjectURL = vi.fn(() => "blob:clip");
    URL.revokeObjectURL = vi.fn();
    act(() => {
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await click(send());
    expect(panel().querySelector<HTMLInputElement>('.fork-ai-choice input[type="radio"]:checked')!.value).toBe("cad");
    expect(panel().textContent).toContain("A clip with two holes.");
    const size = () => panel().querySelector<HTMLInputElement>(".fork-ai-size input");
    expect(panel().querySelector(".fork-ai-size")!.textContent).toContain("How long is the clip, in mm?");
    // The sculpted shape has no use for it.
    pickWay("photo");
    expect(size()).toBeNull();
    pickWay("cad");
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(size()!, "42");
      size()!.dispatchEvent(new Event("input", { bubbles: true }));
    });
    // Enter in the field spends nothing: only the button that names the price does.
    act(() => size()!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })));
    expect(runBuild).not.toHaveBeenCalled();
    await click(button("Build · 3 credits"));
    expect(runBuild).toHaveBeenCalledWith(
      expect.objectContaining({ prompt: "Build the part in the picture, to every size written on it.\n\nMeasured on the real part: How long is the clip, in mm? 42 mm", photo }),
    );
  });

  it("builds a drawing with the editable-part engine straight to its card, with the visitor's own words", async () => {
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    const input = panel().querySelector<HTMLInputElement>('input[type="file"]')!;
    const drawing = new File([new Uint8Array([1])], "bracket.jpg", { type: "image/jpeg" });
    Object.defineProperty(input, "files", { value: [drawing], configurable: true });
    URL.createObjectURL = vi.fn(() => "blob:drawing");
    URL.revokeObjectURL = vi.fn();
    act(() => {
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    type("Make it 5 mm thick");
    await click(send());
    expect(panel().textContent).not.toContain("Make a 3D model of the photo");
    await click(button("Build · 3 credits"));
    expect(runBuild).toHaveBeenCalledWith(expect.objectContaining({ prompt: "Make it 5 mm thick", photo: drawing }));
  });

  it("takes a photo to Meshy's photo route with the sculpted-shape engine, for its named price", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 0, paid: 25 } });
    vi.mocked(uploadPhoto).mockResolvedValue({ generation: { id: "p1", status: "done", formats: ["stl"] } });
    vi.mocked(runEditorCommand).mockResolvedValue({ imported: [{ id: "photo-body" }] });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    await openPanel();
    const input = panel().querySelector<HTMLInputElement>('input[type="file"]')!;
    const photo = new File([new Uint8Array([1])], "cat.jpg", { type: "image/jpeg" });
    Object.defineProperty(input, "files", { value: [photo], configurable: true });
    URL.createObjectURL = vi.fn(() => "blob:photo");
    URL.revokeObjectURL = vi.fn();
    act(() => {
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await click(send());
    expect(routePrompt).not.toHaveBeenCalled();
    expect(panel().textContent).toContain("Make a 3D model of the photo");
    expect(panel().textContent).toContain("Meshy");
    await click(button("Make it 3D · 20 credits"));
    await flush();
    expect(uploadPhoto).toHaveBeenCalledWith(photo, { engine: "meshy", mode: "image_to_3d" });
    expect(panel().textContent).toContain("The model is in your design.");
  });

  it("keeps a paid photo model when the connection drops while it is made: Try again follows it, with no new create", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 0, paid: 25 } });
    vi.mocked(uploadPhoto).mockResolvedValue({ generation: { id: "p1", status: "queued" }, balances: { free_gpu: 0, paid: 5 } });
    vi.mocked(pollGeneration)
      .mockRejectedValueOnce(new AiApiError("network"))
      .mockResolvedValueOnce({ id: "p1", status: "done", formats: ["stl"] });
    vi.mocked(runEditorCommand).mockResolvedValue({ imported: [{ id: "photo-body" }] });
    await openPanel();
    const input = panel().querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(input, "files", { value: [new File([new Uint8Array([1])], "cat.jpg", { type: "image/jpeg" })], configurable: true });
    URL.createObjectURL = vi.fn(() => "blob:photo");
    URL.revokeObjectURL = vi.fn();
    act(() => {
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await click(send());
    pickWay("photo");
    await click(button("Make it 3D · 20 credits"));
    await flush();
    expect(panel().textContent).toContain("It is paid for and still being made");
    expect(button("Try again")).toBeTruthy();
    expect(composer()).toBeNull();
    await click(button("Try again"));
    await flush();
    expect(vi.mocked(pollGeneration).mock.calls.map((call) => call[0])).toEqual(["p1", "p1"]);
    expect(uploadPhoto).toHaveBeenCalledTimes(1);
    expect(panel().textContent).toContain("The model is in your design.");
  });

  it("never offers a second refine while the first is lost on the way: Try again picks it up and replaces the preview", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 15, paid: 30 } });
    vi.mocked(createGeneration)
      .mockResolvedValueOnce({ generation: { id: "g1", status: "queued" }, balances: { free_gpu: 15, paid: 26 } })
      .mockResolvedValueOnce({ generation: { id: "g2", status: "queued" }, balances: { free_gpu: 15, paid: 11 } });
    vi.mocked(pollGeneration)
      .mockResolvedValueOnce({ id: "g1", status: "done", formats: ["stl"] })
      .mockRejectedValueOnce(new AiApiError("network"))
      .mockResolvedValueOnce({ id: "g2", status: "done", formats: ["stl"] });
    let imports = 0;
    vi.mocked(runEditorCommand).mockImplementation(async (action) => (action === "import_file" ? { imported: [{ id: (imports += 1) === 1 ? "preview-body" : "refined-body" }] } : {}));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    await openPanel();
    type("A small dragon figurine");
    await click(send());
    await flush();
    await click(button("Add detail · 15 credits"));
    await flush();
    expect(panel().textContent).toContain("It is paid for and still being made");
    expect(panel().textContent).toContain("It will also appear in AI Studio on 3dnaklik.si.");
    expect(button(/Add detail/)).toBeUndefined();
    await click(button("Try again"));
    await flush();
    expect(createGeneration).toHaveBeenCalledTimes(2);
    expect(vi.mocked(pollGeneration).mock.calls.map((call) => call[0])).toEqual(["g1", "g2", "g2"]);
    expect(runEditorCommand).toHaveBeenCalledWith("delete_objects", { ids: ["preview-body"] }, expect.anything());
    expect(panel().textContent).toContain("The model is in your design.");
  });

  it("speaks Slovenian on the preview and the lost connection: the refine with its plural, the note, AI Studio", () => {
    const base: MeshState = {
      phase: "preview", step: "preview", source: "Zmaj", prompt: "Zmaj", progress: null, queued: false, previewId: "g1",
      previewBodies: ["b1"], resultId: "g1", pending: null, runningId: null, failure: null, order: { busy: false, url: null, code: null },
    };
    const props = {
      lang: "sl" as const, session: { ...SESSION, balances: { free_gpu: 0, paid: 30 } }, onRefine: vi.fn(), onKeep: vi.fn(),
      onRetryImport: vi.fn(), onResume: vi.fn(), onOrderPrint: vi.fn(), onNewRequest: vi.fn(), onBack: vi.fn(),
    };
    const view = () => document.querySelector<HTMLElement>(".fork-ai-mesh")!;
    const labels = () => [...view().querySelectorAll("button")].map((element) => element.textContent?.trim());
    for (const [price, label] of [[2, "Dodaj podrobnosti · 2 kredita"], [3, "Dodaj podrobnosti · 3 krediti"], [15, "Dodaj podrobnosti · 15 kreditov"]] as const) {
      act(() => root!.render(createElement(ForkAiMeshView, { ...props, state: base, refinePrice: price })));
      expect(labels()).toContain(label);
    }
    expect(view().textContent).toContain("Predogled je v tvoji zasnovi. Obdrži ga ali naj Meshy doda podrobnosti.");
    expect(view().textContent).toContain("Meshy izboljša obliko. Barvna različica ostane v AI Studiu na 3dnaklik.si: urejevalnik uvozi samo obliko.");
    expect(view().textContent).not.toMatch(/barv[ea]\b/);
    const lost: MeshState = { ...base, phase: "error", step: "refine", runningId: "g2", failure: { kind: "poll", detail: "network" } };
    act(() => root!.render(createElement(ForkAiMeshView, { ...props, state: lost, refinePrice: 15 })));
    expect(view().textContent).toContain("Model je plačan in se še izdeluje");
    expect(view().textContent).toContain("Prikazal se bo tudi v AI Studiu na 3dnaklik.si.");
  });

  it("goes back to the preview's choice when the refine was refused, and nothing was spent", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 15, paid: 30 } });
    vi.mocked(createGeneration)
      .mockResolvedValueOnce({ generation: { id: "g1", status: "done", formats: ["stl"] }, balances: { free_gpu: 15, paid: 26 } })
      .mockRejectedValueOnce(new AiApiError("meshy_paused", 503));
    vi.mocked(runEditorCommand).mockResolvedValue({ imported: [{ id: "preview-body" }] });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    await openPanel();
    type("A small dragon figurine");
    await click(send());
    await flush();
    await click(button("Add detail · 15 credits"));
    await flush();
    expect(panel().textContent).toContain("Meshy is paused right now.");
    expect(button("Add detail · 15 credits")).toBeTruthy();
    expect(button("Use this one")).toBeTruthy();
  });

  it("refuses a second start while a create or a poll is in flight, so nothing is paid twice", async () => {
    let hook: ReturnType<typeof useAiMesh> | null = null;
    function Harness() {
      hook = useAiMesh({ onBalances: () => undefined, onRefresh: () => undefined, onSignedOut: () => undefined });
      return null;
    }
    vi.mocked(createGeneration).mockReturnValue(new Promise(() => undefined));
    act(() => root!.render(createElement(Harness)));
    act(() => hook!.startPreview("A dragon"));
    act(() => {
      hook!.startPreview("A cat");
      hook!.startPhoto(new File([new Uint8Array([1])], "cat.jpg", { type: "image/jpeg" }), "");
    });
    expect(createGeneration).toHaveBeenCalledTimes(1);
    expect(uploadPhoto).not.toHaveBeenCalled();
    expect(hook!.state.prompt).toBe("A dragon");

    // A preview in the design: two clicks on Add detail make one refine; its poll in flight refuses more.
    act(() => hook!.reset());
    vi.mocked(createGeneration).mockReset()
      .mockResolvedValueOnce({ generation: { id: "g1", status: "done", formats: ["stl"] } })
      .mockResolvedValueOnce({ generation: { id: "g2", status: "queued" } });
    vi.mocked(pollGeneration).mockReturnValue(new Promise(() => undefined));
    vi.mocked(runEditorCommand).mockResolvedValue({ imported: [{ id: "preview-body" }] });
    act(() => hook!.startPreview("A dragon"));
    await flush();
    expect(hook!.state.phase).toBe("preview");
    act(() => {
      hook!.refine();
      hook!.refine();
    });
    await flush();
    act(() => hook!.refine());
    expect(createGeneration).toHaveBeenCalledTimes(2);
    expect(hook!.state.runningId).toBe("g2");
  });

  it("another title-row window collapses the dock instead of closing it", async () => {
    await openPanel();
    type("A wall bracket");
    act(() => root!.render(createElement(ForkAiPanel, { otherPanelOpen: true })));
    expect(panel().hidden).toBe(true);
    expect(tab()!.textContent).toContain("AI");
    expect(aiDockStore.get().open).toBe(true);
    // The tab opens it again, as it was (the editor closes its window on the same event).
    const opened = vi.fn();
    window.addEventListener(OPEN_AI_EVENT, opened);
    act(() => tab()!.click());
    window.removeEventListener(OPEN_AI_EVENT, opened);
    expect(opened).toHaveBeenCalledTimes(1);
    expect(panel().hidden).toBe(false);
    expect(tab()).toBeNull();
    expect(composer()!.value).toBe("A wall bracket");
  });

  it("closes on Escape inside the dock, before the editor sees the key", async () => {
    await openPanel();
    const editorSaw = vi.fn();
    window.addEventListener("keydown", editorSaw);
    act(() => {
      composer()!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    });
    window.removeEventListener("keydown", editorSaw);
    expect(panel()).toBeNull();
    expect(editorSaw).not.toHaveBeenCalled();
    expect(aiDockStore.get()).toEqual({ open: false, building: false });
  });

  it("Esc does not close the dock while a build runs", async () => {
    let finish: (() => void) | null = null;
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => new Promise((resolve) => {
      finish = () => {
        onEvent({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "Done." });
        resolve();
      };
    }));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    const escape = () =>
      act(() => {
        panel().querySelector(".fork-ai-build")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      });
    escape();
    expect(panel()).not.toBeNull();
    expect(panel().hidden).toBe(false);
    // Collapsing is allowed: the tab says it is building.
    act(() => panel().querySelector<HTMLButtonElement>('button[aria-label="Collapse"]')!.click());
    expect(tab()!.textContent).toContain("AI · Building…");
    act(() => tab()!.click());
    act(() => finish!());
    await flush();
    escape();
    expect(panel()).toBeNull();
  });

  it("says what went wrong and the next step when the prices cannot be read, and spends nothing", async () => {
    vi.mocked(getPricing).mockRejectedValue(new AiApiError("network"));
    await openPanel();
    expect(panel().querySelector(".fork-ai-error")!.textContent).toContain("Check your connection");
    type("A wall bracket");
    await click(send());
    // No button names a price it cannot know (the chip, the balance, is no such button).
    expect(button(/ · \d+ credits?$/)).toBeUndefined();
    expect(runBuild).not.toHaveBeenCalled();
  });

  it("a request sent while signed out waits through sign-in to the priced confirm", async () => {
    vi.mocked(fetchSession).mockResolvedValue(null);
    vi.mocked(runBuild).mockResolvedValue(undefined);
    act(() => root!.render(createElement(ForkAiPanel)));
    act(() => openAiPanel({ prompt: "wall hook for a 2 kg bag", engine: "cad" }));
    await flush();
    expect(panel().querySelector(".fork-ai-bubble")!.textContent).toBe("wall hook for a 2 kg bag");
    expect(panel().querySelector(".sign-in-mock")).not.toBeNull();
    expect(signIn.props!.lang).toBe("en");
    expect(getPricing).not.toHaveBeenCalled();
    act(() => signIn.props!.onSignedIn(SESSION));
    await flush();
    expect(panel().querySelector(".sign-in-mock")).toBeNull();
    const confirm = button("Build · 3 credits");
    expect(confirm).toBeTruthy();
    expect(confirm!.disabled).toBe(false);
    expect(runBuild).not.toHaveBeenCalled();
    expect(routePrompt).not.toHaveBeenCalled();
    await click(confirm);
    expect(runBuild).toHaveBeenCalledTimes(1);
    expect(vi.mocked(runBuild).mock.calls[0][0].prompt).toBe("wall hook for a 2 kg bag");
  });

  it("a sign-in noticed on focus (a popup left open, an email link) also goes to the priced confirm, never further", async () => {
    vi.mocked(fetchSession).mockResolvedValue(null);
    act(() => root!.render(createElement(ForkAiPanel)));
    act(() => openAiPanel({ prompt: "wall hook for a 2 kg bag", engine: "auto" }));
    await flush();
    expect(panel().querySelector(".sign-in-mock")).not.toBeNull();
    const onChange = vi.mocked(watchSession).mock.calls.at(-1)![0];
    act(() => onChange(SESSION));
    await flush();
    // Auto asks the router (free), then names both prices; nothing starts.
    expect(routePrompt).toHaveBeenCalledWith("wall hook for a 2 kg bag", "en");
    expect(button("Build · 3 credits")).toBeTruthy();
    expect(runBuild).not.toHaveBeenCalled();
    expect(createGeneration).not.toHaveBeenCalled();
  });

  it("Enter sends, Shift+Enter and IME composition do not", async () => {
    await openPanel();
    type("A wall bracket");
    const key = (init: KeyboardEventInit) => {
      const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, ...init });
      act(() => {
        composer()!.dispatchEvent(event);
      });
      return event;
    };
    key({ isComposing: true });
    await flush();
    expect(routePrompt).not.toHaveBeenCalled();
    expect(panel().querySelector(".fork-ai-bubble")).toBeNull();
    const newLine = key({ shiftKey: true });
    await flush();
    expect(newLine.defaultPrevented).toBe(false);
    expect(routePrompt).not.toHaveBeenCalled();
    const sent = key({});
    await flush();
    expect(sent.defaultPrevented).toBe(true);
    expect(routePrompt).toHaveBeenCalledTimes(1);
    expect(panel().querySelector(".fork-ai-bubble")!.textContent).toBe("A wall bracket");
    // Ctrl+Enter (Cmd+Enter) sends as well.
    await click(button("Back"));
    expect(composer()!.value).toBe("A wall bracket");
    key({ ctrlKey: true });
    await flush();
    expect(routePrompt).toHaveBeenCalledTimes(2);
  });

  it("a landing hand-off fills the composer without sending", async () => {
    window.sessionStorage.setItem(PENDING_KEY, JSON.stringify({ prompt: "wall hook for a 2 kg bag", engine: "cad", at: Date.now() }));
    act(() => root!.render(createElement(ForkAiPanel)));
    await flush();
    expect(panel()).not.toBeNull();
    expect(composer()!.value).toBe("wall hook for a 2 kg bag");
    expect(panel().querySelector<HTMLInputElement>('.fork-ai-composer input[type="radio"][value="cad"]')!.checked).toBe(true);
    expect(panel().querySelector(".fork-ai-bubble")).toBeNull();
    expect(routePrompt).not.toHaveBeenCalled();
    expect(runBuild).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem(PENDING_KEY)).toBeNull();
    // Taken once: a dock mounted again opens empty and closed.
    act(() => root!.unmount());
    expect(aiDockStore.get()).toEqual({ open: false, building: false });
    root = createRoot(host);
    act(() => root!.render(createElement(ForkAiPanel)));
    await flush();
    expect(panel()).toBeNull();
    // Build goes on from the filled composer: its Send names the price, and nothing runs before that click.
    act(() => root!.unmount());
    window.sessionStorage.setItem(PENDING_KEY, JSON.stringify({ prompt: "wall hook for a 2 kg bag", engine: "cad", at: Date.now() }));
    root = createRoot(host);
    act(() => root!.render(createElement(ForkAiPanel)));
    await flush();
    expect(send().textContent).toBe("Build · 3 credits");
    expect(runBuild).not.toHaveBeenCalled();
    await click(send());
    expect(runBuild).toHaveBeenCalledTimes(1);
  });

  it("a landing hand-off puts the caret in the composer, after the words; a plain open does not", async () => {
    window.sessionStorage.setItem(PENDING_KEY, JSON.stringify({ prompt: "wall hook for a 2 kg bag", engine: "cad", at: Date.now() }));
    act(() => root!.render(createElement(ForkAiPanel)));
    await flush();
    expect(document.activeElement).toBe(composer());
    expect(composer()!.selectionStart).toBe("wall hook for a 2 kg bag".length);
    expect(composer()!.selectionEnd).toBe("wall hook for a 2 kg bag".length);
    act(() => root!.unmount());
    document.body.innerHTML = "";
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    await openPanel();
    expect(document.activeElement).not.toBe(composer());
  });

  it("a build shows every picture Claude took", async () => {
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
      for (const [id, data] of [["p1", "AAAA"], ["p2", "BBBB"]]) {
        const call = { id, name: "capture_image", input: {} };
        onEvent({ type: "step", phase: "start", call });
        onEvent({ type: "step", phase: "end", call, result: { toolUseId: id, ok: true, content: "{}", mutated: false, image: { mediaType: "image/jpeg", data } } });
      }
      return new Promise(() => undefined);
    });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    const pictures = [...panel().querySelectorAll<HTMLImageElement>(".fork-ai-stream img")];
    expect(pictures.map((picture) => picture.getAttribute("src"))).toEqual(["data:image/jpeg;base64,AAAA", "data:image/jpeg;base64,BBBB"]);
    // Each picture is named by its step's caption.
    expect(pictures.map((picture) => picture.alt)).toEqual(["Took a picture", "Took a picture"]);
  });

  it("the stream folds older steps", async () => {
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
      onEvent({ type: "turn", seq: 1, text: "I'll build the shelf from boxes." });
      for (let index = 1; index <= 9; index += 1) {
        const call = { id: `s${index}`, name: "create_shape", input: { kind: "box", width: index * 10, depth: 10, height: 2 } };
        onEvent({ type: "step", phase: "start", call });
        onEvent({ type: "step", phase: "end", call, result: { toolUseId: call.id, ok: true, content: "{}", mutated: true } });
      }
      return new Promise(() => undefined);
    });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A shelf");
    await click(send());
    const steps = () => [...panel().querySelectorAll(".fork-ai-stream .fork-ai-step")].map((step) => step.textContent);
    expect(steps()).toHaveLength(6);
    expect(steps()[0]).toBe("Added a box 40 × 10 × 2 mm");
    // Claude's own words stay in sight.
    expect(panel().textContent).toContain("I'll build the shelf from boxes.");
    await click(button("+ 3 earlier steps"));
    expect(steps()).toHaveLength(9);
    expect(steps()[0]).toBe("Added a box 10 × 10 × 2 mm");
    expect(button(/earlier step/)).toBeUndefined();
    // The focus goes to the first step it brought back, not to the page.
    expect(document.activeElement!.textContent).toBe("Added a box 10 × 10 × 2 mm");
  });

  it("the result card leads with Order a print and the used line", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 7, paid: 0 } });
    vi.mocked(runBuild).mockImplementation(async ({ onEvent }) => {
      const shot = { id: "p1", name: "capture_image", input: {} };
      onEvent({ type: "step", phase: "start", call: shot });
      onEvent({ type: "step", phase: "end", call: shot, result: { toolUseId: "p1", ok: true, content: "{}", mutated: false, image: { mediaType: "image/jpeg", data: "AAAA" } } });
      onEvent({ type: "done", status: "done", charged: true, balances: { free_gpu: 4, paid: 0 }, text: "The case is ready." });
    });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    expect(panel().querySelector("[aria-expanded]")!.textContent).toBe("7 credits");
    type("A Raspberry Pi 4 case");
    await click(send());
    const card = panel().querySelector<HTMLElement>(".fork-ai-card")!;
    expect(card.textContent).toContain("The case is ready.");
    expect(card.querySelector("img")!.getAttribute("src")).toBe("data:image/jpeg;base64,AAAA");
    const labels = [...card.querySelectorAll("button")].map((element) => element.textContent?.trim());
    expect(labels[0]).toBe("Order a print");
    expect(card.querySelector("button")!.className).toContain("icon-tag-ok");
    expect(labels).toContain("Download STL");
    expect(labels.some((label) => /undo/i.test(label ?? ""))).toBe(false);
    // The build ran no print check of its own: the check stays a button.
    expect(labels).toContain("Check for printing");
    expect(card.textContent).toContain("Used 3 credits · 4 left");
    // Download STL opens the export window, as Order a print does.
    const opened = vi.fn();
    window.addEventListener(OPEN_EXPORT_EVENT, opened);
    await click(button("Download STL"));
    window.removeEventListener(OPEN_EXPORT_EVENT, opened);
    expect(opened).toHaveBeenCalledTimes(1);
  });

  it("the result card shows the print-check badge of the build's last check instead of the button", async () => {
    const checked = (id: string, answer: unknown) => ({ toolUseId: id, ok: true, content: JSON.stringify(answer), mutated: false });
    vi.mocked(runBuild)
      .mockImplementationOnce(async ({ onEvent }) => {
        const call = { id: "k1", name: "check_print", input: {} };
        onEvent({ type: "step", phase: "start", call });
        onEvent({ type: "step", phase: "end", call, result: checked("k1", { scope: "design", floating: [], overhangs: { areaMm2: 0 } }) });
        onEvent({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "Done." });
      })
      .mockImplementationOnce(async ({ onEvent }) => {
        const call = { id: "k2", name: "check_print", input: {} };
        onEvent({ type: "step", phase: "start", call });
        onEvent({ type: "step", phase: "end", call, result: checked("k2", { scope: "design", floating: [{}], openMeshes: [{}] }) });
        onEvent({ type: "done", status: "done", charged: true, balances: { free_gpu: 9, paid: 0 }, text: "Done." });
      });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    const card = () => panel().querySelector<HTMLElement>(".fork-ai-card")!;
    expect(card().textContent).toContain("Ready to print · no problems found");
    expect(button("Check for printing")).toBeUndefined();
    type("Make it longer");
    await click(send());
    expect(card().textContent).toContain("2 things to check");
    expect(card().textContent).toContain("1 part floats above the plate.");
    expect(card().textContent).toContain("1 body has an open mesh.");
  });

  it("a follow-up keeps the earlier run as one line", async () => {
    vi.mocked(runBuild)
      .mockImplementationOnce(async ({ onEvent }) => {
        for (const [id, width] of [["a1", 60], ["a2", 30]] as const) {
          const call = { id, name: "create_shape", input: { kind: "box", width, depth: 20, height: 4 } };
          onEvent({ type: "step", phase: "start", call });
          onEvent({ type: "step", phase: "end", call, result: { toolUseId: id, ok: true, content: "{}", mutated: true } });
        }
        onEvent({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "The bracket is ready." });
      })
      .mockImplementationOnce(() => new Promise(() => undefined));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    expect(composer()!.placeholder).toBe("Ask for a change, e.g. make the walls 3 mm");
    type("Make the plate 6 mm thick");
    await click(send());
    expect(runBuild).toHaveBeenCalledTimes(2);
    const line = panel().querySelector<HTMLButtonElement>(".fork-ai-run-line")!;
    expect(line.textContent).toContain("steps");
    expect(line.textContent).toBe("A wall bracket · 2 steps · 3 credits");
    expect(line.getAttribute("aria-expanded")).toBe("false");
    expect(panel().textContent).not.toContain("Added a box 60 × 20 × 4 mm");
    expect(panel().textContent).not.toContain("The bracket is ready.");
    expect([...panel().querySelectorAll(".fork-ai-bubble")].map((bubble) => bubble.textContent)).toEqual(["Make the plate 6 mm thick"]);
    // It opens again as it was, without the actions, which would act on the design as it is now.
    await click(line);
    expect(line.getAttribute("aria-expanded")).toBe("true");
    const run = panel().querySelector<HTMLElement>(".fork-ai-run")!;
    expect(run.textContent).toContain("A wall bracket");
    expect(run.textContent).toContain("Added a box 60 × 20 × 4 mm");
    expect(run.textContent).toContain("The bracket is ready.");
    expect(run.textContent).toContain("Used 3 credits · 12 left");
    expect([...run.querySelectorAll("button")].map((element) => element.textContent)).toEqual(["A wall bracket · 2 steps · 3 credits"]);
    // And it folds again.
    await click(line);
    expect(panel().textContent).not.toContain("The bracket is ready.");
  });

  it("cuts a long prompt in the earlier run's line at 60 characters", async () => {
    const long = "A wall bracket for a heavy shelf, 60 mm wide, with two countersunk screw holes and a lip";
    vi.mocked(runBuild)
      .mockImplementationOnce(async ({ onEvent }) => onEvent({ type: "done", status: "done", charged: false, balances: { free_gpu: 15, paid: 0 }, text: "Nothing to do." }))
      .mockImplementationOnce(() => new Promise(() => undefined));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type(long);
    await click(send());
    type("Again");
    await click(send());
    expect(panel().querySelector(".fork-ai-run-line")!.textContent).toBe(`${long.slice(0, 60).trimEnd()}… · 0 steps · 0 credits`);
  });

  it("a priced Send starts the build with exactly one start call", async () => {
    vi.mocked(runBuild).mockImplementation(() => new Promise(() => undefined));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    const priced = send();
    expect(priced.textContent).toBe("Build · 3 credits");
    // A double click is one build.
    act(() => {
      priced.click();
      priced.click();
    });
    await flush();
    expect(runBuild).toHaveBeenCalledTimes(1);
    expect(vi.mocked(runBuild).mock.calls[0][0].prompt).toBe("A wall bracket");
    expect(routePrompt).not.toHaveBeenCalled();
    expect(panel().querySelector(".fork-ai-choice")).toBeNull();
    expect(button("Stop")).toBeTruthy();
  });

  it("Enter with a priced Send goes to the card: only the click on the button that names the price starts it", async () => {
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    expect(send().textContent).toBe("Build · 3 credits");
    act(() => {
      composer()!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    });
    await flush();
    expect(runBuild).not.toHaveBeenCalled();
    const card = panel().querySelector<HTMLElement>(".fork-ai-choice")!;
    expect(card).not.toBeNull();
    await click([...card.querySelectorAll<HTMLButtonElement>("button")].find((element) => element.textContent === "Build · 3 credits"));
    expect(runBuild).toHaveBeenCalledTimes(1);
  });

  it("a priced Send of a sculpted shape makes one preview, also on a double click", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 15, paid: 30 } });
    vi.mocked(createGeneration).mockReturnValue(new Promise(() => undefined));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    await openPanel();
    type("A small dragon figurine");
    const priced = send();
    expect(priced.textContent).toBe("Make a preview · 4 credits");
    act(() => {
      priced.click();
      priced.click();
    });
    await flush();
    expect(createGeneration).toHaveBeenCalledTimes(1);
    expect(panel().querySelector(".fork-ai-choice")).toBeNull();
  });

  it("keeps Send unpriced, going through the card, in Auto, with a photo, or when the balance does not cover it", async () => {
    await openPanel();
    type("A wall bracket");
    // Auto: the router and the card decide.
    expect(send().textContent).toBe("Build");
    const cad = panel().querySelector<HTMLInputElement>('.fork-ai-composer input[type="radio"][value="cad"]')!;
    act(() => cad.click());
    expect(send().textContent).toBe("Build · 3 credits");
    // A photo goes to Meshy's photo route whatever the engine: its card names that price.
    URL.createObjectURL = vi.fn(() => "blob:photo");
    URL.revokeObjectURL = vi.fn();
    const input = panel().querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(input, "files", { value: [new File([new Uint8Array([1])], "cat.jpg", { type: "image/jpeg" })], configurable: true });
    act(() => {
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(send().textContent).toBe("Build");
    act(() => panel().querySelector<HTMLButtonElement>('button[aria-label="Remove the photo"]')!.click());
    expect(send().textContent).toBe("Build · 3 credits");
    // Meshy is paid from bought credits only, and this account has none: the card says so.
    const mesh = panel().querySelector<HTMLInputElement>('.fork-ai-composer input[type="radio"][value="mesh"]')!;
    act(() => mesh.click());
    expect(send().textContent).toBe("Build");
    await click(send());
    expect(createGeneration).not.toHaveBeenCalled();
    expect(button("Make a preview · 4 credits")!.disabled).toBe(true);
  });

  it("the sign-in path still lands on the card", async () => {
    vi.mocked(fetchSession).mockResolvedValue(null);
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    act(() => root!.render(createElement(ForkAiPanel)));
    act(() => openAiPanel({ prompt: "wall hook for a 2 kg bag", engine: "cad" }));
    await flush();
    act(() => signIn.props!.onSignedIn(SESSION));
    await flush();
    const card = panel().querySelector<HTMLElement>(".fork-ai-choice")!;
    expect(card).not.toBeNull();
    expect([...card.querySelectorAll("button")].map((element) => element.textContent)).toContain("Build · 3 credits");
    expect(runBuild).not.toHaveBeenCalled();
    // The composer names no price while the card waits (the card's is the one priced click); it is empty, so it sends nothing.
    expect(send().textContent).toBe("Build");
    expect(send().disabled).toBe(true);
  });

  it("a sign-in noticed twice at once (the sign-in view and the focus watch) asks the router once and shows one card", async () => {
    vi.mocked(fetchSession).mockResolvedValue(null);
    act(() => root!.render(createElement(ForkAiPanel)));
    act(() => openAiPanel({ prompt: "wall hook for a 2 kg bag", engine: "auto" }));
    await flush();
    const watched = vi.mocked(watchSession).mock.calls.at(-1)![0];
    act(() => {
      signIn.props!.onSignedIn(SESSION);
      watched(SESSION);
    });
    await flush();
    // And once more from the watch, after the card is up.
    act(() => vi.mocked(watchSession).mock.calls.at(-1)![0](SESSION));
    await flush();
    expect(routePrompt).toHaveBeenCalledTimes(1);
    expect(panel().querySelectorAll(".fork-ai-choice")).toHaveLength(1);
    expect(runBuild).not.toHaveBeenCalled();
    expect(createGeneration).not.toHaveBeenCalled();
  });

  it("hides the composer while a paid model waits for Try again, so a new request cannot drop it", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 0, paid: 30 } });
    vi.mocked(createGeneration).mockResolvedValue({ generation: { id: "g1", status: "queued" }, balances: { free_gpu: 0, paid: 26 } });
    vi.mocked(pollGeneration)
      .mockRejectedValueOnce(new AiApiError("network"))
      .mockResolvedValueOnce({ id: "g1", status: "done", formats: ["stl"] });
    vi.mocked(runEditorCommand).mockResolvedValue({ imported: [{ id: "preview-body" }] });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    await openPanel();
    type("A small dragon figurine");
    await click(send());
    await flush();
    expect(panel().textContent).toContain("It is paid for and still being made");
    expect(composer()).toBeNull();
    await click(button("Try again"));
    await flush();
    expect(vi.mocked(pollGeneration).mock.calls.map((call) => call[0])).toEqual(["g1", "g1"]);
    expect(createGeneration).toHaveBeenCalledTimes(1);
    expect(panel().textContent).toContain("The preview is in your design.");
    expect(composer()).not.toBeNull();
  });

  it("announces the conversation once: one live region, and the ticking timer outside what it reads", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    try {
      vi.setSystemTime(new Date("2026-12-11T10:00:00Z"));
      vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
        const call = { id: "c1", name: "create_shape", input: { kind: "box", width: 60, depth: 20, height: 4 } };
        onEvent({ type: "step", phase: "start", call });
        onEvent({ type: "step", phase: "end", call, result: { toolUseId: "c1", ok: true, content: "{}", mutated: true } });
        return new Promise(() => undefined);
      });
      window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
      await openPanel();
      type("A wall bracket");
      await click(send());
      const live = [...panel().querySelectorAll("[aria-live]")];
      expect(live).toHaveLength(1);
      expect(live[0].getAttribute("aria-live")).toBe("polite");
      expect(live[0].textContent).toContain("Added a box 60 × 20 × 4 mm");
      // No live region inside it, so each line is read once.
      expect(live[0].querySelectorAll('[role="status"], [role="alert"], [role="log"], [role="timer"]')).toHaveLength(0);
      const thinking = () => panel().querySelector<HTMLElement>(".fork-ai-thinking")!;
      expect(thinking().textContent).toBe("Thinking · 0 s");
      expect(thinking().getAttribute("aria-hidden")).toBe("true");
      const built = vi.mocked(streamLines).mock.calls.length;
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(thinking().textContent).toBe("Thinking · 3 s");
      // Only the timer ticked: the stream's lines (and their pictures) were not built again.
      expect(vi.mocked(streamLines).mock.calls.length).toBe(built);
    } finally {
      vi.useRealTimers();
    }
  });

  it("folds the steps of each build afresh: opening one build's earlier steps does not open the next one's", async () => {
    const nine = (prefix: string) => ({ onEvent }: { onEvent: (event: never) => void }) => {
      for (let index = 1; index <= 9; index += 1) {
        const call = { id: `${prefix}${index}`, name: "create_shape", input: { kind: "box", width: index * 10, depth: 10, height: 2 } };
        onEvent({ type: "step", phase: "start", call } as never);
        onEvent({ type: "step", phase: "end", call, result: { toolUseId: call.id, ok: true, content: "{}", mutated: true } } as never);
      }
    };
    vi.mocked(runBuild)
      .mockImplementationOnce(async (options) => {
        nine("a")(options);
        options.onEvent({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "Shelf one." });
      })
      .mockImplementationOnce((options) => {
        nine("b")(options);
        return new Promise(() => undefined);
      });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A shelf");
    await click(send());
    await click(button("+ 3 earlier steps"));
    expect(button(/earlier step/)).toBeUndefined();
    // The follow-up's priced Send keeps the build view where it is: the new build still starts folded.
    type("A second shelf");
    await click(send());
    expect(runBuild).toHaveBeenCalledTimes(2);
    expect(button("+ 3 earlier steps")).toBeTruthy();
    expect(panel().querySelectorAll(".fork-ai-build .fork-ai-stream .fork-ai-step")).toHaveLength(6);
  });

  it("drops a print-check answer that comes back after the next build has started", async () => {
    vi.mocked(runBuild)
      .mockImplementationOnce(async ({ onEvent }) => onEvent({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "The first one." }))
      .mockImplementationOnce(async ({ onEvent }) => onEvent({ type: "done", status: "done", charged: true, balances: { free_gpu: 9, paid: 0 }, text: "The second one." }));
    let answer: (value: unknown) => void = () => undefined;
    vi.mocked(runEditorCommand).mockImplementation(async (action) => (action === "list_objects" ? { objects: [{ id: "a" }] } : new Promise((resolve) => (answer = resolve))));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    await click(button("Check for printing"));
    await flush();
    expect(panel().textContent).toContain("Checking…");
    type("Make it longer");
    await click(send());
    expect(panel().textContent).toContain("The second one.");
    act(() => answer({ scope: "design", floating: [{}] }));
    await flush();
    const card = panel().querySelector<HTMLElement>(".fork-ai-card")!;
    expect(card.textContent).not.toContain("part floats");
    expect(card.textContent).not.toContain("Checking…");
    expect(button("Check for printing")!.disabled).toBe(false);
  });

  it("names a charged earlier build's cost the way the card does when its price is unknown", () => {
    const state: BuildState = {
      phase: "done", entries: [], summary: "Done.", status: "done", charged: true, costKnown: false, stopped: false, errorCode: null,
      prompt: "A hook", active: null, check: { running: false, answer: null, error: null }, lastEventAt: 0, run: 1,
    } as BuildState;
    const render = (price: number | null, charged: boolean) => {
      act(() => root!.render(createElement(ForkAiEarlierRun, { lang: "en", run: { key: 1, prompt: "A hook", photo: null, state: { ...state, charged }, price, left: 4 } })));
      return host.querySelector(".fork-ai-run-line")!.textContent;
    };
    expect(render(null, true)).toBe("A hook · 0 steps · Credits were used");
    expect(render(3, true)).toBe("A hook · 0 steps · 3 credits");
    expect(render(null, false)).toBe("A hook · 0 steps · 0 credits");
  });

  it("the focus follows a run: Stop when the card's priced click starts it, then Order a print when it is done", async () => {
    type Emit = Parameters<Parameters<typeof runBuild>[0]["onEvent"]>[0];
    let emit: ((event: Emit) => void) | null = null;
    let finish: (() => void) | null = null;
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
      emit = onEvent;
      return new Promise((resolve) => (finish = () => resolve()));
    });
    await openPanel();
    type("A wall bracket");
    await click(send());
    const confirm = button("Build · 3 credits")!;
    act(() => confirm.focus());
    await click(confirm);
    expect(runBuild).toHaveBeenCalledTimes(1);
    // The card's button went away with the card: the focus is on Stop, so Escape and Tab still work in the dock.
    expect(document.activeElement).toBe(button("Stop"));
    act(() => emit!({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "Ready." }));
    act(() => finish!());
    await flush();
    expect(document.activeElement).toBe(button("Order a print"));
  });

  it("the focus goes to Stop after the composer's priced Send, and stays on it once Stop is pressed; then to the composer", async () => {
    type Emit = Parameters<Parameters<typeof runBuild>[0]["onEvent"]>[0];
    let emit: ((event: Emit) => void) | null = null;
    let finish: (() => void) | null = null;
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
      emit = onEvent;
      return new Promise((resolve) => (finish = () => resolve()));
    });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    act(() => send().focus());
    await click(send());
    const stop = button("Stop")!;
    expect(document.activeElement).toBe(stop);
    await click(stop);
    // Stopping: the same button keeps the focus (not disabled, which would drop it), and a second press does nothing.
    expect(document.activeElement).toBe(stop);
    expect(stop.textContent).toBe("Stopping after this step…");
    expect(stop.disabled).toBe(false);
    expect(stop.getAttribute("aria-disabled")).toBe("true");
    act(() => emit!({ type: "done", status: "cancelled", charged: false, balances: { free_gpu: 15, paid: 0 }, text: "" }));
    act(() => finish!());
    await flush();
    expect(document.activeElement).toBe(composer());
  });

  it("after a failed build the focus goes to the composer", async () => {
    type Emit = Parameters<Parameters<typeof runBuild>[0]["onEvent"]>[0];
    let emit: ((event: Emit) => void) | null = null;
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
      emit = onEvent;
      return new Promise(() => undefined);
    });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    act(() => button("Stop")!.focus());
    act(() => emit!({ type: "error", code: "network" }));
    await flush();
    expect(panel().textContent).toContain("Check your connection");
    expect(document.activeElement).toBe(composer());
  });

  it("the end of a run never takes the focus from the canvas or the ribbon", async () => {
    type Emit = Parameters<Parameters<typeof runBuild>[0]["onEvent"]>[0];
    let emit: ((event: Emit) => void) | null = null;
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
      emit = onEvent;
      return new Promise(() => undefined);
    });
    const canvas = document.createElement("canvas");
    canvas.tabIndex = 0;
    document.body.append(canvas);
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    act(() => canvas.focus());
    act(() => emit!({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "Ready." }));
    await flush();
    expect(button("Order a print")).toBeTruthy();
    expect(document.activeElement).toBe(canvas);
  });

  it("a sculpted shape keeps the focus in the dock while it is made, then Order a print once the model is in", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 0, paid: 30 } });
    let made: (value: { id: string; status: string; formats: string[] }) => void = () => undefined;
    vi.mocked(uploadPhoto).mockResolvedValue({ generation: { id: "p1", status: "queued" }, balances: { free_gpu: 0, paid: 10 } });
    vi.mocked(pollGeneration).mockReturnValue(new Promise((resolve) => (made = resolve)));
    vi.mocked(runEditorCommand).mockResolvedValue({ imported: [{ id: "photo-body" }] });
    await openPanel();
    const input = panel().querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(input, "files", { value: [new File([new Uint8Array([1])], "cat.jpg", { type: "image/jpeg" })], configurable: true });
    URL.createObjectURL = vi.fn(() => "blob:photo");
    URL.revokeObjectURL = vi.fn();
    act(() => {
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await click(send());
    pickWay("photo");
    const confirm = button("Make it 3D · 20 credits")!;
    act(() => confirm.focus());
    await click(confirm);
    expect(uploadPhoto).toHaveBeenCalledTimes(1);
    // No Stop for Meshy: the dock itself keeps the focus, so Escape still reaches it.
    expect(panel().contains(document.activeElement)).toBe(true);
    await act(async () => made({ id: "p1", status: "done", formats: ["stl"] }));
    await flush();
    expect(panel().textContent).toContain("The model is in your design.");
    expect(document.activeElement).toBe(button("Order a print"));
  });

  it("the toolbar's open takes the engine chosen on the front door meanwhile, until something is sent", async () => {
    act(() => root!.render(createElement(ForkAiPanel)));
    // The front door shares the stored choice: the visitor picks Editable part there, then opens the dock by hand.
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    act(() => {
      window.dispatchEvent(new Event(OPEN_AI_EVENT));
    });
    await flush();
    const radio = (value: string) => panel().querySelector<HTMLInputElement>(`.fork-ai-composer input[type="radio"][value="${value}"]`)!;
    expect(radio("cad").checked).toBe(true);
    type("A wall bracket");
    act(() => {
      composer()!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    });
    await flush();
    // Once a request is sent, the dock's own choice stands.
    act(() => radio("auto").click());
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    act(() => {
      window.dispatchEvent(new Event(OPEN_AI_EVENT));
    });
    await flush();
    expect(radio("auto").checked).toBe(true);
  });

  it("a Build pressed before the dock's code has loaded waits for it, and is taken once", async () => {
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    // The front door's Build, with nobody listening yet.
    openAiPanel({ prompt: "wall hook for a 2 kg bag", engine: "cad" });
    act(() => root!.render(createElement(ForkAiPanel)));
    await flush();
    expect(panel().querySelector(".fork-ai-bubble")!.textContent).toBe("wall hook for a 2 kg bag");
    // The same way as the event: to the card that names the price, never further.
    expect(panel().querySelector(".fork-ai-choice")).not.toBeNull();
    expect(runBuild).not.toHaveBeenCalled();
    // Taken once: a dock mounted again does not send it again.
    act(() => root!.unmount());
    root = createRoot(host);
    act(() => root!.render(createElement(ForkAiPanel)));
    await flush();
    expect(panel()).toBeNull();
    // A request the mounted dock heard is not kept for a later one either.
    act(() => openAiPanel({ prompt: "a cable clip, 6 mm", engine: "cad" }));
    await flush();
    act(() => root!.unmount());
    root = createRoot(host);
    act(() => root!.render(createElement(ForkAiPanel)));
    await flush();
    expect(panel()).toBeNull();
  });

  it("says what is left only once the balance after the build is known", async () => {
    let refreshed: (session: typeof SESSION) => void = () => undefined;
    vi.mocked(runBuild).mockImplementation(async ({ onEvent }) => {
      vi.mocked(fetchSession).mockReturnValueOnce(new Promise((resolve) => (refreshed = resolve)));
      // A done without balances: the panel reads the account again.
      onEvent({ type: "done", status: "done", charged: true, text: "Ready." });
    });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    const card = () => panel().querySelector<HTMLElement>(".fork-ai-card")!;
    // The balance shown is still the one from before the build: no "15 left".
    expect(card().textContent).toContain("Used 3 credits.");
    expect(card().textContent).not.toContain("left");
    await act(async () => refreshed({ ...SESSION, balances: { free_gpu: 12, paid: 0 } }));
    await flush();
    expect(card().textContent).toContain("Used 3 credits · 12 left");
  });

  it("the collapsed tab is named for what it does, and says when it builds", async () => {
    vi.mocked(runBuild).mockImplementation(() => new Promise(() => undefined));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    act(() => panel().querySelector<HTMLButtonElement>('button[aria-label="Collapse"]')!.click());
    expect(tab()!.getAttribute("aria-label")).toBe("Open Build with AI");
    act(() => tab()!.click());
    type("A wall bracket");
    await click(send());
    act(() => panel().querySelector<HTMLButtonElement>('button[aria-label="Collapse"]')!.click());
    expect(tab()!.textContent).toContain("AI · Building…");
    // The name holds the words it shows (label in name).
    expect(tab()!.getAttribute("aria-label")).toBe("Open Build with AI · Building…");
  });

  it("after the sign-in only the card names the price: the composer's Build stays unpriced while the card waits", async () => {
    vi.mocked(fetchSession).mockResolvedValue(null);
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    act(() => root!.render(createElement(ForkAiPanel)));
    act(() => openAiPanel({ prompt: "wall hook for a 2 kg bag", engine: "cad" }));
    await flush();
    act(() => signIn.props!.onSignedIn(SESSION));
    await flush();
    const priced = [...panel().querySelectorAll<HTMLButtonElement>("button")].filter((element) => / · \d+ credits?$/.test(element.textContent ?? ""));
    expect(priced).toHaveLength(1);
    expect(priced[0].closest(".fork-ai-choice")).not.toBeNull();
    expect(send().textContent).toBe("Build");
    // Back takes the request to the composer, whose Send names the price again.
    await click(button("Back"));
    expect(composer()!.value).toBe("wall hook for a 2 kg bag");
    expect(send().textContent).toBe("Build · 3 credits");
  });

  it("the front door's Build from a signed-in visitor with a fixed engine stops at the priced card", async () => {
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    act(() => root!.render(createElement(ForkAiPanel)));
    act(() => openAiPanel({ prompt: "wall hook for a 2 kg bag", engine: "cad" }));
    await flush();
    const card = panel().querySelector<HTMLElement>(".fork-ai-choice")!;
    expect(card).not.toBeNull();
    expect([...card.querySelectorAll("button")].map((element) => element.textContent)).toContain("Build · 3 credits");
    expect(routePrompt).not.toHaveBeenCalled();
    expect(runBuild).not.toHaveBeenCalled();
    expect(createGeneration).not.toHaveBeenCalled();
  });

  it("lets the progress bar carry Meshy's percent, so the conversation does not read it out on every poll", () => {
    const making: MeshState = {
      phase: "making", step: "preview", source: "Dragon", prompt: "A dragon", progress: 42, queued: false, previewId: null,
      previewBodies: [], resultId: null, pending: null, runningId: "g1", failure: null, order: { busy: false, url: null, code: null },
    };
    const props = {
      lang: "en" as const, session: { ...SESSION, balances: { free_gpu: 0, paid: 30 } }, refinePrice: 15, onRefine: vi.fn(), onKeep: vi.fn(),
      onRetryImport: vi.fn(), onResume: vi.fn(), onOrderPrint: vi.fn(), onNewRequest: vi.fn(), onBack: vi.fn(),
    };
    act(() => root!.render(createElement(ForkAiMeshView, { ...props, state: making })));
    const busy = host.querySelector<HTMLElement>(".fork-ai-busy")!;
    expect(busy.textContent).toBe("Meshy is making the model… 42 %");
    // The words are read once; the number that changes on every poll is not.
    expect(busy.querySelector('span[aria-hidden="true"]')!.textContent).toBe(" 42 %");
    const bar = host.querySelector<HTMLElement>('[role="progressbar"]')!;
    expect(bar.getAttribute("aria-valuenow")).toBe("42");
    // Its name stays the same as the value moves.
    expect(bar.getAttribute("aria-label")).toBe("Meshy is making the model");
    act(() => root!.render(createElement(ForkAiMeshView, { ...props, state: { ...making, progress: 60 } })));
    expect(host.querySelector('[role="progressbar"]')!.getAttribute("aria-label")).toBe("Meshy is making the model");
    // Waiting has no number: it is read.
    act(() => root!.render(createElement(ForkAiMeshView, { ...props, state: { ...making, phase: "starting", progress: null, queued: true } })));
    expect(host.querySelector(".fork-ai-busy")!.textContent).toBe("Waiting for Meshy…");
    expect(host.querySelector('.fork-ai-busy span[aria-hidden="true"]')).toBeNull();
  });
});

describe("the editor's notices say AI while a run works in the design (lib/forkAiRunFlag.ts)", () => {
  type Emit = Parameters<Parameters<typeof runBuild>[0]["onEvent"]>[0];
  /** A build that answers when the test says, and ends when it is stopped (as runBuild does on its signal). */
  function controlledBuilds() {
    const builds: { emit: (event: Emit) => void; finish: () => void }[] = [];
    vi.mocked(runBuild).mockImplementation(({ onEvent, signal }) => new Promise<void>((resolve) => {
      signal?.addEventListener("abort", () => resolve());
      builds.push({ emit: onEvent, finish: () => resolve() });
    }));
    return builds;
  }

  it("a build is a run from its start until it has ended: done, failed, or stopped", async () => {
    const builds = controlledBuilds();
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    expect(aiRunActive()).toBe(false);

    type("A wall bracket");
    await click(send());
    expect(aiRunActive()).toBe(true);
    act(() => builds[0].emit({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 0 }, text: "Ready." }));
    // The answer came, the build's own promise not yet: its last steps may still be landing.
    expect(aiRunActive()).toBe(true);
    await act(async () => builds[0].finish());
    await flush();
    expect(aiRunActive()).toBe(false);

    type("A shelf bracket");
    await click(send());
    expect(aiRunActive()).toBe(true);
    act(() => builds[1].emit({ type: "error", code: "network" }));
    await act(async () => builds[1].finish());
    await flush();
    expect(aiRunActive()).toBe(false);

    type("A cable clip");
    await click(send());
    expect(aiRunActive()).toBe(true);
    await click(button("Stop"));
    expect(aiRunActive()).toBe(false);
  });

  it("a dock that goes away mid-build ends the run", async () => {
    controlledBuilds();
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    expect(aiRunActive()).toBe(true);
    act(() => root!.unmount());
    root = null;
    await flush();
    expect(aiRunActive()).toBe(false);
  });

  it("a Meshy model is a run until it is in the design, or the job failed", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 15, paid: 30 } });
    let made: (value: { id: string; status: string; formats: string[] }) => void = () => undefined;
    vi.mocked(createGeneration)
      .mockResolvedValueOnce({ generation: { id: "g1", status: "queued" }, balances: { free_gpu: 15, paid: 26 } })
      .mockRejectedValueOnce(new AiApiError("meshy_paused", 503));
    vi.mocked(pollGeneration).mockReturnValue(new Promise((resolve) => (made = resolve)));
    vi.mocked(runEditorCommand).mockResolvedValue({ imported: [{ id: "preview-body" }] });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "mesh");
    await openPanel();
    type("A small dragon figurine");
    await click(send());
    expect(aiRunActive()).toBe(true);
    await act(async () => made({ id: "g1", status: "done", formats: ["stl"] }));
    await flush();
    expect(panel().textContent).toContain("The preview is in your design.");
    expect(aiRunActive()).toBe(false);
    await click(button("Add detail · 15 credits"));
    await flush();
    expect(panel().textContent).toContain("Meshy is paused right now.");
    expect(aiRunActive()).toBe(false);
  });
});

describe("the focus and the one priced button around a finished or refused build", () => {
  type Emit = Parameters<Parameters<typeof runBuild>[0]["onEvent"]>[0];
  const pricedButtons = () => [...panel().querySelectorAll<HTMLButtonElement>("button")].filter((element) => / · \d+ credits?$/.test(element.textContent ?? ""));

  it("a build that ended, then a priced Meshy start, keeps the focus in the dock", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 15, paid: 30 } });
    let emit: ((event: Emit) => void) | null = null;
    let finish: (() => void) | null = null;
    vi.mocked(runBuild).mockImplementation(({ onEvent }) => {
      emit = onEvent;
      return new Promise((resolve) => (finish = () => resolve()));
    });
    vi.mocked(createGeneration).mockReturnValue(new Promise(() => undefined));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    act(() => emit!({ type: "done", status: "done", charged: true, balances: { free_gpu: 12, paid: 30 }, text: "Ready." }));
    await act(async () => finish!());
    await flush();
    expect(document.activeElement).toBe(button("Order a print"));
    // A sculpted shape next, from the composer's priced Send: the build's reset and Meshy's start come in one go.
    act(() => panel().querySelector<HTMLInputElement>('.fork-ai-composer input[type="radio"][value="mesh"]')!.click());
    type("A small dragon figurine");
    const priced = send();
    expect(priced.textContent).toBe("Make a preview · 4 credits");
    act(() => priced.focus());
    await click(priced);
    expect(createGeneration).toHaveBeenCalledTimes(1);
    // Send went away with the footer: the dock itself holds the focus while Meshy works, so Escape still reaches it.
    expect(document.activeElement).not.toBe(document.body);
    expect(panel().contains(document.activeElement)).toBe(true);
  });

  it("after a refused start is stopped, only the restart names the price, and the focus stays in the dock", async () => {
    vi.mocked(finishBuild).mockReset().mockResolvedValue({ buildId: "open-1", status: "done", charged: false, balances: { free_gpu: 15, paid: 0 } });
    vi.mocked(runBuild).mockImplementationOnce(async ({ onEvent }) => onEvent({ type: "error", code: "build_active", activeBuildId: "open-1" }));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    expect(panel().querySelector(".fork-ai-error")!.textContent).toContain("A build is already running.");
    let answer: (value: { buildId: string; status: string; charged: boolean; balances: { free_gpu: number; paid: number } }) => void = () => undefined;
    vi.mocked(finishBuild).mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    const stopIt = button("Stop it")!;
    act(() => stopIt.focus());
    await click(stopIt);
    // Stopping: the button keeps the focus (aria-disabled, not disabled, which drops it), and a second press does nothing.
    expect(stopIt.disabled).toBe(false);
    expect(stopIt.getAttribute("aria-disabled")).toBe("true");
    expect(document.activeElement).toBe(stopIt);
    await click(stopIt);
    expect(finishBuild).toHaveBeenCalledTimes(1);
    await act(async () => answer({ buildId: "open-1", status: "done", charged: false, balances: { free_gpu: 15, paid: 0 } }));
    await flush();
    // The restart is the one priced button; the composer's Send names no price meanwhile.
    const restart = button("Build · 3 credits")!;
    expect(pricedButtons()).toEqual([restart]);
    expect(send().textContent).toBe("Build");
    expect(document.activeElement).toBe(restart);
    // Back to the composer: its Send names the price again.
    await click(button("Back"));
    expect(send().textContent).toBe("Build · 3 credits");
    expect(pricedButtons()).toHaveLength(1);
  });

  it("the refused start's card hands the focus from Stop it to the restart, or to Back without one", () => {
    const refused: BuildState = {
      phase: "error", entries: [], summary: "", status: null, charged: false, costKnown: false, stopped: false, errorCode: "build_active",
      prompt: "A wall bracket", active: { id: "open-1", stopping: false, stopped: false, error: null },
      check: { running: false, answer: null, error: null }, lastEventAt: 0, run: 1, balancesFresh: false,
    };
    const props = { lang: "en" as const, left: null, onStopActive: vi.fn(), onRestart: vi.fn(), onCheckPrint: vi.fn(), onOrderPrint: vi.fn(), onDownload: vi.fn(), onBack: vi.fn() };
    const view = (price: number | null, active: BuildState["active"]) => act(() => root!.render(createElement(ForkAiBuildView, { ...props, price, state: { ...refused, active } })));
    const named = (label: string) => [...host.querySelectorAll<HTMLButtonElement>("button")].find((element) => element.textContent === label);
    for (const price of [3, null]) {
      view(price, refused.active);
      act(() => named("Stop it")!.focus());
      view(price, { ...refused.active!, stopping: true });
      view(price, { ...refused.active!, stopped: true });
      expect(document.activeElement).toBe(named(price === null ? "Back" : "Build · 3 credits"));
      act(() => root!.unmount());
      root = createRoot(host);
    }
    // Focus elsewhere (the canvas) is left where it is.
    const canvas = document.createElement("canvas");
    canvas.tabIndex = 0;
    document.body.append(canvas);
    view(3, refused.active);
    act(() => canvas.focus());
    view(3, { ...refused.active!, stopped: true });
    expect(document.activeElement).toBe(canvas);
  });
});
