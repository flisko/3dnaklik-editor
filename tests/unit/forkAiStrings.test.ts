import { describe, expect, it } from "vitest";
import { aiLang, aiText, credits, describeStep, errorInfo, ERRORS, printCheckLines, privacyUrl, SIMPLE, tooManyTries } from "@/lib/forkAiStrings";

const ok = (answer: unknown) => ({ ok: true, content: JSON.stringify(answer) });
const failed = (message: string) => ({ ok: false, content: message });

/** Every string of a table: the values, the items of arrays, and what each function says for sample arguments. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value === "function") return [String((value as (...args: unknown[]) => unknown)(3, 5))];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

/** The shape of a table: its keys, nested, and the arity of each function. */
function shape(value: unknown): unknown {
  if (typeof value === "function") return `fn/${value.length}`;
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, shape(item)]));
  return typeof value;
}

describe("AI panel strings", () => {
  it("speaks Slovenian for Slovenian and English for every other language", () => {
    expect(aiLang("sl")).toBe("sl");
    expect(aiLang("en")).toBe("en");
    expect(aiLang("de")).toBe("en");
    expect(aiText("sl").title).toBe("Gradnja z AI");
    expect(aiText("en").title).toBe("Build with AI");
  });

  it("counts credits with the Slovenian plural forms", () => {
    expect(credits(1, "en")).toBe("1 credit");
    expect(credits(0, "en")).toBe("0 credits");
    expect(credits(3, "en")).toBe("3 credits");
    expect(credits(1, "sl")).toBe("1 kredit");
    expect(credits(2, "sl")).toBe("2 kredita");
    expect(credits(3, "sl")).toBe("3 krediti");
    expect(credits(4, "sl")).toBe("4 krediti");
    expect(credits(5, "sl")).toBe("5 kreditov");
    expect(credits(0, "sl")).toBe("0 kreditov");
    expect(credits(11, "sl")).toBe("11 kreditov");
    expect(credits(19, "sl")).toBe("19 kreditov");
    expect(credits(101, "sl")).toBe("101 kredit");
    expect(credits(102, "sl")).toBe("102 kredita");
    expect(credits(103, "sl")).toBe("103 krediti");
    expect(credits(111, "sl")).toBe("111 kreditov");
  });

  // Ruling 25: Meshy's refine adds detail; its colour stays in AI Studio, since the editor imports the shape only.
  it("offers the refine as detail, not colour, and names AI Studio for the colour and a lost paid model", () => {
    expect(`${aiText("en").refine} · ${credits(15, "en")}`).toBe("Add detail · 15 credits");
    expect(`${aiText("sl").refine} · ${credits(2, "sl")}`).toBe("Dodaj podrobnosti · 2 kredita");
    expect(`${aiText("sl").refine} · ${credits(15, "sl")}`).toBe("Dodaj podrobnosti · 15 kreditov");
    expect(aiText("en").refineNote).toBe("Meshy refines the shape. The coloured version stays in AI Studio on 3dnaklik.si: the editor imports the shape only.");
    expect(aiText("sl").refineNote).toBe("Meshy izboljša obliko. Barvna različica ostane v AI Studiu na 3dnaklik.si: urejevalnik uvozi samo obliko.");
    expect(aiText("en").pollLost).toMatch(/It will also appear in AI Studio on 3dnaklik\.si\.$/);
    expect(aiText("sl").pollLost).toMatch(/Prikazal se bo tudi v AI Studiu na 3dnaklik\.si\.$/);
    expect(aiText("en").meshPrices("4 credits", "19 credits")).toBe("4 credits for the preview, 19 credits with detail");
    expect(aiText("sl").meshPrices("4 krediti", "19 kreditov")).toBe("predogled: 4 krediti, s podrobnostmi: 19 kreditov");
    for (const key of ["refine", "previewReady", "meshProvider"] as const) {
      expect(aiText("en")[key]).not.toMatch(/colou?r/i);
      expect(aiText("sl")[key]).not.toMatch(/barv/i);
    }
  });

  it("links the privacy policy in the panel's language", () => {
    expect(privacyUrl("sl", "https://3dnaklik.si/sl/privacy")).toBe("https://3dnaklik.si/sl/privacy");
    expect(privacyUrl("en", "https://3dnaklik.si/sl/privacy")).toBe("https://3dnaklik.si/en/privacy");
    expect(privacyUrl("en", undefined)).toBe("");
  });

  it("names the engines where the visitor chooses: Claude (Anthropic) and Meshy, no GPU tier", () => {
    for (const lang of ["en", "sl"] as const) {
      const text = aiText(lang);
      expect(text.engines.cad[1]).toContain("Claude (Anthropic)");
      expect(text.engines.mesh[1]).toContain("Meshy");
      expect(text.cadProvider).toContain("Claude (Anthropic)");
      expect(text.meshProvider).toContain("Meshy");
      expect(text.photoProvider).toContain("Meshy");
      expect(JSON.stringify(Object.values(text).filter((value) => typeof value === "string"))).not.toMatch(/GPU|Standard|Premium/);
      expect(text.privacyBefore).toContain("Anthropic");
      expect(text.privacyBefore).toContain("Meshy");
    }
  });

  it("has the same keys in English and Slovenian", () => {
    expect(shape(aiText("sl"))).toEqual(shape(aiText("en")));
    expect(Object.keys(ERRORS.sl).sort()).toEqual(Object.keys(ERRORS.en).sort());
    for (const code of Object.keys(ERRORS.en)) expect(ERRORS.sl[code][1]).toBe(ERRORS.en[code][1]);
    expect(Object.keys(SIMPLE.sl).sort()).toEqual(Object.keys(SIMPLE.en).sort());
  });

  // Ruling 8 of the UX polish: the site's voice is informal ("ti") and gender-neutral, the AI strings included.
  it("every sl string is informal", () => {
    const sl = [...strings(aiText("sl")), ...strings(ERRORS.sl), ...strings(SIMPLE.sl), errorInfo("http_500", "sl").text];
    expect(sl.length).toBeGreaterThan(100);
    for (const line of sl) {
      expect(line).not.toMatch(/\b(dobite|izberite|poskusite|prijavite|kliknite|kupite|lahko greste|ste)\b/i);
      // "vaš", "vam", "vas" as whole words (\b does not see č, š or ž as letters).
      expect(line).not.toMatch(/(^|[^\p{L}])(vaš\p{L}*|vam|vas)(?!\p{L})/iu);
    }
  });

  it("says the sign-in lines in both languages", () => {
    expect(aiText("en").signIn.intro).toBe("Sign in to build it. New accounts get 15 free credits.");
    expect(aiText("sl").signIn.intro).toBe("Za gradnjo se prijavi. Nov račun dobi 15 brezplačnih kreditov.");
    expect(aiText("en").signIn.sent("ana@example.com")).toBe("We sent a 6-digit code to ana@example.com.");
    expect(aiText("sl").signIn.sent("ana@example.com")).toBe("Na ana@example.com smo poslali 6-mestno kodo.");
    expect(aiText("sl").signIn.kept).toBe("Tvoja zahteva ostane. Po prijavi ceno potrdiš z enim klikom.");
    expect(errorInfo("code_rate_limited", "en").text).toBe("Too many codes asked for. Try again in 15 minutes.");
    expect(errorInfo("code_rate_limited", "sl").text).toBe("Preveč zahtev za kodo. Poskusi znova čez 15 minut.");
    expect(errorInfo("invalid_email", "en").text).toBe("Check the email address.");
    expect(errorInfo("invalid_email", "sl").text).toBe("Preveri e-naslov.");
  });

  // Ruling R19: a rate-limited code check names the wait from Retry-After, 15 minutes without one.
  it("names the wait of a rate-limited code check: minutes under an hour, else hours, rounded up", () => {
    expect(tooManyTries(120_000, "en")).toBe("Too many tries. Try again in 2 minutes, or use the sign-in link in the email.");
    expect(tooManyTries(7_200_000, "en")).toBe("Too many tries. Try again in 2 hours, or use the sign-in link in the email.");
    expect(tooManyTries(undefined, "en")).toBe("Too many tries. Try again in 15 minutes, or use the sign-in link in the email.");
    expect(tooManyTries(Number.NaN, "en")).toBe("Too many tries. Try again in 15 minutes, or use the sign-in link in the email.");
    expect(tooManyTries(1_000, "en")).toBe("Too many tries. Try again in 1 minute, or use the sign-in link in the email.");
    expect(tooManyTries(60_000, "en")).toBe("Too many tries. Try again in 1 minute, or use the sign-in link in the email.");
    expect(tooManyTries(61_000, "en")).toBe("Too many tries. Try again in 2 minutes, or use the sign-in link in the email.");
    expect(tooManyTries(3_540_001, "en")).toBe("Too many tries. Try again in 1 hour, or use the sign-in link in the email.");
    expect(tooManyTries(3_600_000, "en")).toBe("Too many tries. Try again in 1 hour, or use the sign-in link in the email.");
    expect(tooManyTries(3_600_001, "en")).toBe("Too many tries. Try again in 2 hours, or use the sign-in link in the email.");
    expect(tooManyTries(undefined, "sl")).toBe("Preveč poskusov. Poskusi znova čez 15 minut ali uporabi povezavo za prijavo v e-pošti.");
    expect([1, 2, 3, 5].map((n) => tooManyTries(n * 60_000, "sl"))).toEqual([
      "Preveč poskusov. Poskusi znova čez 1 minuto ali uporabi povezavo za prijavo v e-pošti.",
      "Preveč poskusov. Poskusi znova čez 2 minuti ali uporabi povezavo za prijavo v e-pošti.",
      "Preveč poskusov. Poskusi znova čez 3 minute ali uporabi povezavo za prijavo v e-pošti.",
      "Preveč poskusov. Poskusi znova čez 5 minut ali uporabi povezavo za prijavo v e-pošti.",
    ]);
    expect([1, 2, 3, 5].map((n) => tooManyTries(n * 3_600_000, "sl"))).toEqual([
      "Preveč poskusov. Poskusi znova čez 1 uro ali uporabi povezavo za prijavo v e-pošti.",
      "Preveč poskusov. Poskusi znova čez 2 uri ali uporabi povezavo za prijavo v e-pošti.",
      "Preveč poskusov. Poskusi znova čez 3 ure ali uporabi povezavo za prijavo v e-pošti.",
      "Preveč poskusov. Poskusi znova čez 5 ur ali uporabi povezavo za prijavo v e-pošti.",
    ]);
    // The builds' own sentence stays as it was.
    expect(errorInfo("rate_limited", "en").text).toBe("Too many requests at once. Try again later.");
  });

  it("wrongCode plural", () => {
    const sl = aiText("sl").signIn.wrongCode;
    expect(sl(1)).toBe("Koda ni prava. Še 1 poskus.");
    expect(sl(2)).toMatch(/Še 2 poskusa\.$/);
    expect(sl(3)).toMatch(/Še 3 poskusi\.$/);
    expect(sl(4)).toMatch(/Še 4 poskusi\.$/);
    expect(sl(5)).toMatch(/Še 5 poskusov\.$/);
    expect(sl(101)).toMatch(/Še 101 poskus\.$/);
    expect(aiText("en").signIn.wrongCode(1)).toBe("Wrong code. 1 try left.");
    expect(aiText("en").signIn.wrongCode(2)).toBe("Wrong code. 2 tries left.");
  });

  it("says the build's conversation and its result card in both languages, with the plurals", () => {
    const en = aiText("en");
    const sl = aiText("sl");
    expect(en.thinking(12)).toBe("Thinking · 12 s");
    expect(sl.thinking(12)).toBe("Razmišljam · 12 s");
    expect(en.earlier(3)).toBe("+ 3 earlier steps");
    expect(en.earlier(1)).toBe("+ 1 earlier step");
    expect([1, 2, 3, 4, 5, 101].map((n) => sl.earlier(n))).toEqual([
      "+ še 1 prejšnji korak", "+ še 2 prejšnja koraka", "+ še 3 prejšnji koraki", "+ še 4 prejšnji koraki", "+ še 5 prejšnjih korakov", "+ še 101 prejšnji korak",
    ]);
    expect(en.badgeOk).toBe("Ready to print · no problems found");
    expect(sl.badgeOk).toBe("Pripravljeno za tisk · brez težav");
    expect(en.badgeIssues(2)).toBe("2 things to check");
    expect(en.badgeIssues(1)).toBe("1 thing to check");
    expect(sl.badgeIssues(2)).toBe("Za preverbo: 2");
    expect(en.usedLeft("3 credits", 4)).toBe("Used 3 credits · 4 left");
    expect(sl.usedLeft("3 krediti", 4)).toBe("Porabljeno: 3 krediti · na voljo še 4");
    expect(en.downloadStl).toBe("Download STL");
    expect(sl.downloadStl).toBe("Prenesi STL");
    expect(en.followUp).toBe("Ask for a change, e.g. make the walls 3 mm");
    expect(sl.followUp).toBe("Zahtevaj spremembo, npr. stene naj bodo debele 3 mm");
    expect(en.runLine("Raspberry Pi 4 case", 14, "3 credits")).toBe("Raspberry Pi 4 case · 14 steps · 3 credits");
    expect(en.runLine("Hook", 1, "3 credits")).toBe("Hook · 1 step · 3 credits");
    expect([1, 2, 3, 5].map((n) => sl.runLine("Ohišje", n, "3 krediti"))).toEqual([
      "Ohišje · 1 korak · 3 krediti", "Ohišje · 2 koraka · 3 krediti", "Ohišje · 3 koraki · 3 krediti", "Ohišje · 5 korakov · 3 krediti",
    ]);
  });
});

describe("describeStep", () => {
  it("names an added shape with its size from the call, else from the answer", () => {
    expect(describeStep({ name: "create_shape", input: { kind: "cylinder", width: 20, depth: 20, height: 5 } }, ok({}), "en")).toBe("Added a cylinder 20 × 20 × 5 mm");
    expect(describeStep({ name: "create_shape", input: { kind: "box" } }, ok({ object: { kind: "box", dimensions: { width: 60, depth: 12.5, height: 4 } } }), "en")).toBe("Added a box 60 × 12.5 × 4 mm");
    expect(describeStep({ name: "create_shape", input: { kind: "box" } }, ok({ object: { kind: "box", dimensions: { width: 60, depth: 12.5, height: 4 } } }), "sl")).toBe("Dodano: kvader 60 × 12,5 × 4 mm");
    expect(describeStep({ name: "create_shape", input: { kind: "roundedBox", width: 10 } }, undefined, "en")).toBe("Added a rounded box");
    expect(describeStep({ name: "create_shape", input: { kind: "archPart", size: 8 } }, undefined, "en")).toBe("Added an arch 8 × 8 × 8 mm");
  });

  it("says when the added shape is a hole", () => {
    expect(describeStep({ name: "create_shape", input: { kind: "cylinder", hole: true, width: 4, depth: 4, height: 10 } }, ok({}), "en")).toBe("Added a cylinder hole 4 × 4 × 10 mm");
    expect(describeStep({ name: "create_shape", input: { kind: "countersink" } }, ok({ object: { hole: true, dimensions: { width: 8, depth: 8, height: 3 } } }), "en")).toBe("Added a countersink hole 8 × 8 × 3 mm");
    expect(describeStep({ name: "create_shape", input: { kind: "cylinder", hole: true, width: 4, depth: 4, height: 10 } }, ok({}), "sl")).toBe("Dodana luknja: valj 4 × 4 × 10 mm");
  });

  it("names a changed object by its name, else its kind", () => {
    expect(describeStep({ name: "update_object", input: { id: "a1", width: 30 } }, ok({ object: { name: "Bracket", kind: "box" } }), "en")).toBe("Changed Bracket");
    expect(describeStep({ name: "update_object", input: { id: "a1" } }, ok({ object: { kind: "cylinder" } }), "en")).toBe("Changed cylinder");
    expect(describeStep({ name: "update_object", input: { id: "a1" } }, ok({ object: { name: "Nosilec" } }), "sl")).toBe("Spremenjeno: Nosilec");
  });

  it("has a plain sentence for cutting, joining, edges, hollowing, repeating, checking and pictures", () => {
    expect(describeStep({ name: "boolean_cut", input: {} }, ok({}), "en")).toBe("Cut the holes");
    expect(describeStep({ name: "group_objects", input: {} }, ok({}), "en")).toBe("Joined the parts");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", edgeIds: ["e1", "e2", "e3", "e4"] } }, ok({}), "en")).toBe("Rounded 4 edges");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "chamfer", edgeIds: ["e1"] } }, ok({}), "en")).toBe("Chamfered 1 edge");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", allEdges: true } }, ok({}), "en")).toBe("Rounded all edges");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", edgeIds: ["e1", "e2"] } }, ok({}), "sl")).toBe("Zaobljeni robovi: 2");
    // Edges asked for by name ("vertical", "top", ...): the editor's answer counts them; without a count, the name says which.
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", edgeIds: "vertical" } }, ok({ selectedEdgeIds: [1, 3, 5, 7] }), "en")).toBe("Rounded 4 edges");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", edgeIds: "vertical" } }, ok({}), "en")).toBe("Rounded the upright edges");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "chamfer", edgeIds: "top" } }, ok({}), "en")).toBe("Chamfered the top edges");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", edgeIds: "bottom" } }, ok({}), "en")).toBe("Rounded the bottom edges");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", edgeIds: "all" } }, ok({}), "en")).toBe("Rounded all edges");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", edgeIds: "vertical" } }, ok({ selectedEdgeIds: [1, 3, 5, 7] }), "sl")).toBe("Zaobljeni robovi: 4");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", edgeIds: "vertical" } }, ok({}), "sl")).toBe("Zaobljeni pokončni robovi");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "chamfer", edgeIds: "bottom" } }, ok({}), "sl")).toBe("Posneti spodnji robovi");
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", edgeIds: "all" } }, ok({}), "sl")).toBe("Zaobljeni vsi robovi");
    expect(describeStep({ name: "hollow_object", input: { thickness: 2 } }, ok({}), "en")).toBe("Hollowed it to a 2 mm wall");
    expect(describeStep({ name: "hollow_object", input: { thickness: 1.5 } }, ok({}), "sl")).toBe("Izvotljeno, stena 1,5 mm");
    expect(describeStep({ name: "array_objects", input: { mode: "row", count: 4 } }, ok({}), "en")).toBe("Repeated it 4 times");
    expect(describeStep({ name: "array_objects", input: { mode: "grid", count: 3, rows: 2 } }, ok({}), "en")).toBe("Repeated it 6 times");
    expect(describeStep({ name: "check_print", input: {} }, ok({}), "en")).toBe("Checked it for printing");
    expect(describeStep({ name: "capture_image", input: {} }, ok({}), "en")).toBe("Took a picture");
  });

  it("reads every reading tool as looking at the design", () => {
    for (const name of ["read_scene", "list_objects", "shape_settings", "list_edges", "measurements"]) {
      expect(describeStep({ name, input: {} }, ok({}), "en")).toBe("Looked at the design");
      expect(describeStep({ name, input: {} }, ok({}), "sl")).toBe("Pregledana zasnova");
    }
  });

  it("says what could not be done and why, briefly", () => {
    expect(describeStep({ name: "apply_edge_treatment", input: { kind: "fillet", edgeIds: ["e1"] } }, failed("The radius is too large for this edge. Try 1 mm or less.\nDetails: ..."), "en"))
      .toBe("Couldn't round the edges: The radius is too large for this edge");
    expect(describeStep({ name: "create_shape", input: { kind: "gear" } }, failed("teeth must be at least 6"), "en")).toBe("Couldn't add a gear: teeth must be at least 6");
    expect(describeStep({ name: "boolean_cut", input: {} }, failed("No holes given"), "sl")).toBe("Ni uspelo – izrez lukenj: No holes given");
    const long = describeStep({ name: "hollow_object", input: {} }, failed("x".repeat(300)), "en");
    expect(long.length).toBeLessThanOrEqual("Couldn't hollow it: ".length + 120);
  });

  it("makes anything else readable from the tool's name", () => {
    expect(describeStep({ name: "make_lid", input: {} }, ok({}), "en")).toBe("Make lid");
    expect(describeStep({ name: "make_lid", input: {} }, ok({}), "sl")).toBe("Korak: make lid");
    expect(describeStep({ name: "make_lid", input: {} }, failed("Not a box"), "en")).toBe("Couldn't make lid: Not a box");
  });
});

describe("errors and the print check", () => {
  it("gives every error code a sentence and the next action", () => {
    expect(errorInfo("insufficient_credits", "en")).toMatchObject({ action: "buy", known: true });
    expect(errorInfo("build_active", "en").text).toContain("A build is already running");
    expect(errorInfo("rate_limited", "en").text).toContain("Try again later");
    expect(errorInfo("daily_limit", "sl").text).toContain("Poskusi znova pozneje");
    expect(errorInfo("editor_ai_off", "en").text).toBe("AI building is paused right now.");
    expect(errorInfo("toolset_unavailable", "en")).toMatchObject({ action: "reload" });
    expect(errorInfo("toolset_unavailable", "en").text).toContain("Reload the page to update the editor");
    expect(errorInfo("network", "en").text).toContain("Check your connection");
    expect(errorInfo("unauthorized", "en").action).toBe("signIn");
    expect(errorInfo("http_500", "en")).toEqual({ text: "That did not work (http_500). Try again.", action: "retry", known: false });
    for (const lang of ["en", "sl"] as const) {
      for (const code of ["insufficient_credits", "build_active", "rate_limited", "daily_limit", "editor_ai_off", "toolset_unavailable", "network", "unauthorized"]) {
        expect(errorInfo(code, lang).text).not.toMatch(/sorry|oprost/i);
      }
    }
  });

  it("turns the print check's answer into lines", () => {
    expect(printCheckLines({ scope: "design", warnings: 0, thinWalls: { places: [] }, floating: [], smallContact: [], overhangs: { angle: 45, areaMm2: 0 }, openMeshes: [] }, "en"))
      .toEqual(["No printing problems found."]);
    const lines = printCheckLines({
      scope: "selection",
      minimumWallMm: 0.8,
      thinWalls: { places: [{ thinnestMm: 0.6 }], thinnestMm: 0.6 },
      floating: [{}],
      smallContact: [{}, {}],
      overhangs: { angle: 45, areaMm2: 120.5 },
      openMeshes: [{}],
    }, "en");
    expect(lines).toEqual([
      "Only the selected objects were checked.",
      "Thin walls: the thinnest is 0.6 mm (0.8 mm prints reliably).",
      "1 part floats above the plate.",
      "2 parts have little contact with the plate.",
      "Overhangs steeper than 45°: 120.5 mm² (they may need supports).",
      "1 body has an open mesh.",
    ]);
    expect(printCheckLines({ scope: "selection", overhangs: { areaMm2: 0 } }, "sl")).toEqual(["Preverjeni so samo izbrani predmeti.", "Ni najdenih težav za tisk."]);
  });
});
