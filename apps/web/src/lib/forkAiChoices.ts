import type { BuildBalances, RouteAnswer } from "@/lib/forkAiClient";

/**
 * 3DnaKlik fork: what the AI panel offers and what each offer costs. Two engines: Claude (Anthropic) builds an
 * editable part in the open design, Meshy makes a mesh from a description or a photo. Prices come from `GET pricing`
 * only; a key it does not answer makes that offer unavailable, never a guessed price. Pure, apart from the stored
 * engine choice.
 */

/** The price book keys the panel reads. */
export const PRICE_KEYS = {
  build: "claude.editor_build",
  meshPreview: "meshy.text_preview",
  meshRefine: "meshy.text_refine",
  photo: "meshy.image_to_3d",
} as const;

export type Prices = {
  build: number | null;
  meshPreview: number | null;
  meshRefine: number | null;
  photo: number | null;
  /** False while the owner's Meshy account is paused (`meshy.available` in the answer). */
  meshyAvailable: boolean;
};

const priceOf = (raw: Record<string, unknown>, key: string) => {
  const value = raw[key];
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
};

export function readPrices(raw: unknown): Prices {
  const book = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const meshy = book.meshy as { available?: unknown } | undefined;
  return {
    build: priceOf(book, PRICE_KEYS.build),
    meshPreview: priceOf(book, PRICE_KEYS.meshPreview),
    meshRefine: priceOf(book, PRICE_KEYS.meshRefine),
    photo: priceOf(book, PRICE_KEYS.photo),
    meshyAvailable: meshy?.available !== false,
  };
}

/** The three ways a request can go: an editable part, a mesh from the description, a mesh from the photo. */
export type Choice = "cad" | "mesh" | "photo";

export type ChoiceCost = {
  /** What the click that starts it spends; null when the price book does not have it. */
  now: number | null;
  /** The Meshy preview and its refine together, for the mesh; else the same as `now`. */
  total: number | null;
  /** Meshy is paid from bought credits only: the signup grant funds nothing but editable parts here. */
  paidOnly: boolean;
  available: boolean;
};

export function choiceCost(choice: Choice, prices: Prices): ChoiceCost {
  if (choice === "cad") return { now: prices.build, total: prices.build, paidOnly: false, available: prices.build !== null };
  if (choice === "photo") return { now: prices.photo, total: prices.photo, paidOnly: true, available: prices.photo !== null && prices.meshyAvailable };
  const total = prices.meshPreview !== null && prices.meshRefine !== null ? prices.meshPreview + prices.meshRefine : null;
  return { now: prices.meshPreview, total, paidOnly: true, available: prices.meshPreview !== null && prices.meshyAvailable };
}

/**
 * Whether the balance pays `cost`. One bucket pays the whole of it (the backend's rule): the free one when it holds
 * enough, else the bought one; a Meshy job is paid from the bought one only.
 */
export function affordable(balances: BuildBalances, cost: number, paidOnly: boolean): boolean {
  if (paidOnly) return balances.paid >= cost;
  return balances.free_gpu >= cost || balances.paid >= cost;
}

/** The engine switch above the prompt. */
export type Engine = "auto" | "cad" | "mesh";
export const ENGINES: readonly Engine[] = ["auto", "cad", "mesh"];
export const ENGINE_STORAGE_KEY = "3dnaklik.ai.engine";

export function readEngine(storage: Pick<Storage, "getItem"> | null | undefined): Engine {
  try {
    const stored = storage?.getItem(ENGINE_STORAGE_KEY);
    return stored === "cad" || stored === "mesh" ? stored : "auto";
  } catch {
    return "auto";
  }
}

export function storeEngine(storage: Pick<Storage, "setItem"> | null | undefined, engine: Engine): void {
  try {
    storage?.setItem(ENGINE_STORAGE_KEY, engine);
  } catch {
    // Kept for this visit only.
  }
}

/** Whether the router is asked, for the words or the picture: only with Auto. */
export function needsRouting(engine: Engine): boolean {
  return engine === "auto";
}

/**
 * The card that names the price before anything is spent: which offers it shows and which is preselected. A picture of
 * a part (a photo, a sketch, a drawing with sizes) Claude rebuilds as an editable part; one of a figure or an ornament
 * Meshy makes a 3D model of. Auto shows both ways with the router's suggestion (none for `route: null`), for a picture
 * as for words; an explicit engine shows its own way, chosen.
 */
export function choiceCard(engine: Engine, hasPhoto: boolean, route: RouteAnswer | null = null): { options: Choice[]; preselected: Choice | null } {
  if (hasPhoto) {
    if (engine === "cad") return { options: ["cad"], preselected: "cad" };
    if (engine === "mesh") return { options: ["photo"], preselected: "photo" };
    return { options: ["cad", "photo"], preselected: route?.route === "mesh" ? "photo" : (route?.route ?? null) };
  }
  if (engine === "cad") return { options: ["cad"], preselected: "cad" };
  if (engine === "mesh") return { options: ["mesh"], preselected: "mesh" };
  return { options: ["cad", "mesh"], preselected: route?.route ?? null };
}

/** The router's restated prompt goes with the route it suggested; the other route gets the visitor's own words. */
export function promptFor(choice: Choice, prompt: string, route: RouteAnswer | null): string {
  const suggested = route?.route ?? null;
  const refined = route?.refinedPrompt?.trim() ?? "";
  if (refined && suggested && suggested === (choice === "cad" ? "cad" : "mesh")) return refined;
  return prompt.trim();
}

/**
 * The one size the card asks for when an editable part is built from a picture: a photo shows proportions, not how big
 * the part is. The router's question, "" for the general one, or null when none is needed (the picture or the words
 * already give a size, or there is no picture).
 */
export function sizeQuestion(hasPhoto: boolean, route: RouteAnswer | null): string | null {
  if (!hasPhoto) return null;
  const measure = route?.measure?.trim() ?? "";
  return route?.route === "cad" && !measure ? null : measure;
}

/** The longest answer to it. */
export const SIZE_MAX = 60;

/** The build's request with the measured size under it; a bare number is millimetres. At most PROMPT_MAX characters. */
export function withKnownSize(prompt: string, lead: string, question: string | null, answer: string): string {
  const size = answer.replace(/\s+/g, " ").trim().slice(0, SIZE_MAX);
  if (!size) return prompt;
  const line = `\n\n${lead}: ${question ? `${question} ` : ""}${/^\d+([.,]\d+)?$/.test(size) ? `${size} mm` : size}`;
  return `${prompt.slice(0, PROMPT_MAX - line.length)}${line}`;
}

/** A build takes up to 1000 characters; Meshy up to 400, and at least 3 for both. */
export const PROMPT_MAX = 1000;
export const MESH_PROMPT_MAX = 400;
export const PROMPT_MIN = 3;

/** The format the editor imports best of those a generation stored: STL (Meshy always has it), else 3MF. */
export function meshFormat(formats: unknown): "stl" | "3mf" {
  const list = Array.isArray(formats) ? formats : [];
  if (list.includes("stl")) return "stl";
  return list.includes("3mf") ? "3mf" : "stl";
}
