import { afterEach, describe, expect, it, vi } from "vitest";
import { affordable, choiceCard, choiceCost, ENGINE_STORAGE_KEY, meshFormat, needsRouting, PRICE_KEYS, promptFor, readEngine, readPrices, sizeQuestion, storeEngine, withKnownSize } from "@/lib/forkAiChoices";
import { bytesToBase64, createdGeneration, importGeneration, meshFileName, openPendingTab } from "@/lib/forkAiMesh";
import { noteAiResume, resetAiResumeForTests, SIGN_IN_FRESH_MS, SIGN_IN_KEY, takeAiResume } from "@/lib/forkAiResume";

const book = { "claude.editor_build": 3, "meshy.text_preview": 4, "meshy.text_refine": 15, "meshy.image_to_3d": 20, "gpu.image_to_3d": 3, "gpu.text_image": 1, meshy: { available: true } };

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    values,
  };
}

describe("prices and what each way costs", () => {
  it("reads only the Claude and Meshy keys of the price book, never a GPU one", () => {
    expect(Object.values(PRICE_KEYS)).toEqual(["claude.editor_build", "meshy.text_preview", "meshy.text_refine", "meshy.image_to_3d"]);
    const prices = readPrices(book);
    expect(prices).toEqual({ build: 3, meshPreview: 4, meshRefine: 15, photo: 20, meshyAvailable: true });
    expect(choiceCost("cad", prices)).toEqual({ now: 3, total: 3, paidOnly: false, available: true });
    expect(choiceCost("mesh", prices)).toEqual({ now: 4, total: 19, paidOnly: true, available: true });
    expect(choiceCost("photo", prices)).toEqual({ now: 20, total: 20, paidOnly: true, available: true });
  });

  it("makes a way unavailable when its price is missing or Meshy is paused, instead of guessing", () => {
    const prices = readPrices({ "meshy.text_preview": 4, meshy: { available: false } });
    expect(prices.build).toBeNull();
    expect(choiceCost("cad", prices).available).toBe(false);
    expect(choiceCost("mesh", prices)).toMatchObject({ available: false, total: null });
    expect(readPrices(null)).toMatchObject({ build: null, meshyAvailable: true });
  });

  it("pays from one bucket, and Meshy from bought credits only", () => {
    expect(affordable({ free_gpu: 15, paid: 0 }, 3, false)).toBe(true);
    expect(affordable({ free_gpu: 2, paid: 2 }, 3, false)).toBe(false);
    expect(affordable({ free_gpu: 15, paid: 0 }, 4, true)).toBe(false);
    expect(affordable({ free_gpu: 0, paid: 4 }, 4, true)).toBe(true);
  });
});

describe("the engine switch", () => {
  it("remembers the choice under a fork key, Auto by default", () => {
    const storage = memoryStorage();
    expect(readEngine(storage)).toBe("auto");
    storeEngine(storage, "mesh");
    expect(storage.values.get(ENGINE_STORAGE_KEY)).toBe("mesh");
    expect(ENGINE_STORAGE_KEY.startsWith("3dnaklik.")).toBe(true);
    expect(readEngine(storage)).toBe("mesh");
    expect(readEngine(memoryStorage({ [ENGINE_STORAGE_KEY]: "nonsense" }))).toBe("auto");
    expect(readEngine({ getItem: () => { throw new Error("blocked"); } })).toBe("auto");
  });

  it("asks the router only with Auto", () => {
    expect(needsRouting("auto")).toBe(true);
    expect(needsRouting("cad")).toBe(false);
    expect(needsRouting("mesh")).toBe(false);
  });

  it("asks for one size with a part from a picture, in the router's words, unless a size is already there", () => {
    const seen = { route: "cad" as const, reason: "", refinedPrompt: "", photo: true };
    expect(sizeQuestion(true, { ...seen, measure: "How long is the clip, in mm?" })).toBe("How long is the clip, in mm?");
    expect(sizeQuestion(true, { ...seen, measure: "" })).toBeNull();
    // Suggested as a sculpted shape, or not looked at: the editable part, if picked, asks the general question.
    expect(sizeQuestion(true, { ...seen, route: "mesh", measure: "" })).toBe("");
    expect(sizeQuestion(true, null)).toBe("");
    expect(sizeQuestion(false, null)).toBeNull();
  });

  it("puts the measured size under the request: a bare number is mm, nothing typed changes nothing, never over the limit", () => {
    expect(withKnownSize("A clip", "Measured", "How long is it, in mm?", " 42,5 ")).toBe("A clip\n\nMeasured: How long is it, in mm? 42,5 mm");
    expect(withKnownSize("A clip", "Measured", "", "80 mm long")).toBe("A clip\n\nMeasured: 80 mm long");
    expect(withKnownSize("A clip", "Measured", "", "  ")).toBe("A clip");
    const long = withKnownSize("x".repeat(1000), "Measured", "How long?", "80");
    expect(long).toHaveLength(1000);
    expect(long.endsWith("Measured: How long? 80 mm")).toBe(true);
  });

  it("shows both ways with the suggestion for Auto, the chosen one for an explicit choice, a drawing or a photo model for a picture", () => {
    expect(choiceCard("auto", false, { route: "mesh", reason: "A figurine", refinedPrompt: "x" })).toEqual({ options: ["cad", "mesh"], preselected: "mesh" });
    expect(choiceCard("auto", false, { route: null, reason: "", refinedPrompt: "x" })).toEqual({ options: ["cad", "mesh"], preselected: null });
    expect(choiceCard("cad", false)).toEqual({ options: ["cad"], preselected: "cad" });
    expect(choiceCard("mesh", false)).toEqual({ options: ["mesh"], preselected: "mesh" });
    // A picture: Auto offers the editable part and Meshy's model of the photo, with the router's suggestion if it saw it.
    expect(choiceCard("auto", true, { route: "cad", reason: "A bracket", refinedPrompt: "", photo: true })).toEqual({ options: ["cad", "photo"], preselected: "cad" });
    expect(choiceCard("auto", true, { route: "mesh", reason: "A cat", refinedPrompt: "", photo: true })).toEqual({ options: ["cad", "photo"], preselected: "photo" });
    expect(choiceCard("auto", true)).toEqual({ options: ["cad", "photo"], preselected: null });
    expect(choiceCard("cad", true)).toEqual({ options: ["cad"], preselected: "cad" });
    expect(choiceCard("mesh", true)).toEqual({ options: ["photo"], preselected: "photo" });
  });

  it("gives the router's restated prompt to the route it suggested only", () => {
    const route = { route: "cad" as const, reason: "", refinedPrompt: "Bracket 60 mm" };
    expect(promptFor("cad", " bracket ", route)).toBe("Bracket 60 mm");
    expect(promptFor("mesh", " bracket ", route)).toBe("bracket");
    expect(promptFor("cad", " bracket ", null)).toBe("bracket");
  });

  it("imports STL, else 3MF", () => {
    expect(meshFormat(["glb", "stl", "obj"])).toBe("stl");
    expect(meshFormat(["3mf"])).toBe("3mf");
    expect(meshFormat(undefined)).toBe("stl");
  });
});

describe("Meshy results into the design", () => {
  it("reads a create's answer", () => {
    expect(createdGeneration({ generation: { id: "g1", status: "queued" }, balances: { free_gpu: 0, paid: 1 } })).toEqual({ generation: { id: "g1", status: "queued" }, balances: { free_gpu: 0, paid: 1 } });
    expect(() => createdGeneration({})).toThrow();
  });

  it("encodes bytes as base64, in pieces", () => {
    const bytes = new Uint8Array(100_000).map((_, index) => index % 251);
    expect(bytesToBase64(bytes)).toBe(Buffer.from(bytes).toString("base64"));
    expect(bytesToBase64(new ArrayBuffer(0))).toBe("");
  });

  it("names the file after the description or the photo", () => {
    expect(meshFileName("A small dragon figurine with wings, sitting", "stl")).toBe("a-small-dragon-figurine-with.stl");
    expect(meshFileName("Mačka na stolu", "stl")).toBe("macka-na-stolu.stl");
    expect(meshFileName("IMG_2041.JPG", "3mf")).toBe("img-2041.3mf");
    expect(meshFileName("!!!", "stl")).toBe("ai-model.stl");
  });

  it("downloads the finished model and imports it with the editor's import_file, base64 and 60 s", async () => {
    const download = vi.fn(async () => ({ bytes: new Uint8Array([1, 2, 3]).buffer }));
    const run = vi.fn(async () => ({ imported: [{ id: "s1" }, { id: "s2" }] }));
    const ids = await importGeneration({ id: "g1", status: "done", formats: ["glb", "stl"] }, "Dragon", { download, run });
    expect(ids).toEqual(["s1", "s2"]);
    expect(download).toHaveBeenCalledWith("g1", "stl");
    expect(run).toHaveBeenCalledWith("import_file", { fileName: "dragon.stl", base64: "AQID" }, { timeoutMs: 60_000 });
  });

  it("opens the quote's tab on the click, with no way back to the editor", () => {
    const tab = { opener: {} as unknown, location: { replace: vi.fn() }, close: vi.fn() };
    const win = { open: vi.fn(() => tab) } as unknown as Window;
    const pending = openPendingTab(win);
    expect(tab.opener).toBeNull();
    pending?.go("https://3dnaklik.si/sl/quote?file=1");
    expect(tab.location.replace).toHaveBeenCalledWith("https://3dnaklik.si/sl/quote?file=1");
    expect(openPendingTab({ open: () => null } as unknown as Window)).toBeNull();
  });
});

describe("back from signing in", () => {
  afterEach(() => resetAiResumeForTests());

  // What the panel's old new-tab sign-in left in this browser (no code writes it any more; tabs opened before still come back).
  const startedAt = (storage: ReturnType<typeof memoryStorage>, at: number) => storage.setItem(SIGN_IN_KEY, String(at));

  const win = (search: string, storage = memoryStorage()) => ({
    location: { search, pathname: "/", hash: "" },
    history: { state: { kept: true }, replaceState: vi.fn() },
    localStorage: storage,
  });

  it("opens the panel after a sign-in started here, and takes resume= out of the address", () => {
    const storage = memoryStorage();
    startedAt(storage, 1000);
    const page = win("?editor=1&resume=1&lang=sl", storage);
    expect(takeAiResume(page, 2000)).toBe(true);
    expect(page.history.replaceState).toHaveBeenCalledWith({ kept: true }, "", "/?editor=1&lang=sl");
    // Once only.
    expect(takeAiResume(page, 3000)).toBe(false);
  });

  it("uses what page.tsx noted when the address was rewritten before the panel loaded", () => {
    const storage = memoryStorage();
    startedAt(storage, 1000);
    noteAiResume("?editor=1&resume=1&lang=en");
    const page = win("?editor=1&project=p1", storage);
    expect(takeAiResume(page, 2000)).toBe(true);
    expect(page.history.replaceState).not.toHaveBeenCalled();
  });

  it("stays closed for resume=1 from the main site's tool page, and for an old sign-in", () => {
    expect(takeAiResume(win("?editor=1&resume=1"), 2000)).toBe(false);
    const storage = memoryStorage();
    startedAt(storage, 1000);
    expect(takeAiResume(win("?editor=1&resume=1", storage), 1000 + SIGN_IN_FRESH_MS + 1)).toBe(false);
    const fresh = memoryStorage();
    startedAt(fresh, 1000);
    expect(takeAiResume(win("?editor=1", fresh), 2000)).toBe(false);
  });
});
