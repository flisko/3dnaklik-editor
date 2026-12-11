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
  createGeneration: vi.fn(),
  finishBuild: vi.fn(),
  pollGeneration: vi.fn(),
  uploadPhoto: vi.fn(),
  printGeneration: vi.fn(),
  downloadGenerationFile: vi.fn(),
}));
vi.mock("@/lib/forkAiAgent", () => ({ runBuild: vi.fn() }));
vi.mock("@/lib/forkEditorCommands", () => ({ runEditorCommand: vi.fn(), registerCommandRunner: vi.fn() }));

import { ForkAiPanel } from "@/components/ForkAiPanel";
import { ForkAiMeshView, useAiMesh, type MeshState } from "@/components/ForkAiMeshView";
import { fetchSession, watchSession } from "@/lib/forkAccount";
import { runBuild } from "@/lib/forkAiAgent";
import { ENGINE_STORAGE_KEY } from "@/lib/forkAiChoices";
import { AiApiError, createGeneration, downloadGenerationFile, finishBuild, getPricing, pollGeneration, routePrompt, uploadPhoto } from "@/lib/forkAiClient";
import { runEditorCommand } from "@/lib/forkEditorCommands";
import { OPEN_AI_EVENT, OPEN_EXPORT_EVENT } from "@/lib/forkAiConfig";
import { aiDockStore, openAiPanel, PENDING_KEY } from "@/lib/forkAiHandoff";
import { resetAiResumeForTests } from "@/lib/forkAiResume";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SESSION = { email: "ana@example.com", balances: { free_gpu: 15, paid: 0 }, active: 0 };
const PRICES = { "claude.editor_build": 3, "meshy.text_preview": 4, "meshy.text_refine": 15, "meshy.image_to_3d": 20, meshy: { available: true } };

let root: Root | null = null;
let host: HTMLElement;
beforeEach(() => {
  vi.mocked(fetchSession).mockReset().mockResolvedValue(SESSION);
  vi.mocked(getPricing).mockReset().mockResolvedValue(PRICES);
  vi.mocked(routePrompt).mockReset().mockResolvedValue({ route: "cad", reason: "It needs exact holes.", refinedPrompt: "Wall bracket, 60 mm wide, two countersunk holes" });
  vi.mocked(runBuild).mockReset();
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
    await click(send());
    await click(button("Build · 3 credits"));
    expect(panel().querySelector('[role="alert"]')!.textContent).toContain("A build is already running.");
    await click(button("Stop it"));
    expect(finishBuild).toHaveBeenCalledWith("open-1", "cancelled");
    // The server charged it (geometry had been built): that is what the panel says, and the balance follows.
    expect(panel().textContent).toContain("Stopped. 3 credits used.");
    expect(panel().textContent).toContain("12 credits");
    await click(button("Build · 3 credits"));
    expect(runBuild).toHaveBeenCalledTimes(2);
    expect(vi.mocked(runBuild).mock.calls[1][0].prompt).toBe("A wall bracket");
    expect(panel().textContent).toContain("Used 3 credits.");
  });

  it("says what a failed build cost from the server's answer, never assuming a refund", async () => {
    vi.mocked(runBuild).mockImplementation(async ({ onEvent }) => onEvent({ type: "error", code: "network", charged: true, balances: { free_gpu: 12, paid: 0 } }));
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
    await openPanel();
    type("A wall bracket");
    await click(send());
    await click(button("Build · 3 credits"));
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
    await click(send());
    expect(routePrompt).not.toHaveBeenCalled();
    expect(panel().querySelectorAll('input[name="fork-ai-choice"]')).toHaveLength(1);
    expect(button("Build · 3 credits")!.disabled).toBe(false);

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
    await click(send());
    await click(button("Make a preview · 4 credits"));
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

  it("takes a photo to Meshy's photo route whatever the engine, for its named price", async () => {
    vi.mocked(fetchSession).mockResolvedValue({ ...SESSION, balances: { free_gpu: 0, paid: 25 } });
    vi.mocked(uploadPhoto).mockResolvedValue({ generation: { id: "p1", status: "done", formats: ["stl"] } });
    vi.mocked(runEditorCommand).mockResolvedValue({ imported: [{ id: "photo-body" }] });
    window.localStorage.setItem(ENGINE_STORAGE_KEY, "cad");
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
    await click(button("Make it 3D · 20 credits"));
    await flush();
    expect(panel().textContent).toContain("It is paid for and still being made");
    expect(button("Try again")).toBeTruthy();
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
    await click(button("Make a preview · 4 credits"));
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
    await click(button("Make a preview · 4 credits"));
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
    await click(button("Build · 3 credits"));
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
    expect(panel().querySelector('[role="alert"]')!.textContent).toContain("Check your connection");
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
    // Build goes on from the filled composer, to the priced confirm.
    act(() => root!.unmount());
    window.sessionStorage.setItem(PENDING_KEY, JSON.stringify({ prompt: "wall hook for a 2 kg bag", engine: "cad", at: Date.now() }));
    root = createRoot(host);
    act(() => root!.render(createElement(ForkAiPanel)));
    await flush();
    await click(send());
    expect(button("Build · 3 credits")).toBeTruthy();
    expect(runBuild).not.toHaveBeenCalled();
  });
});
