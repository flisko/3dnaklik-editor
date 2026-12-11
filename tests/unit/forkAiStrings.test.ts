import { describe, expect, it } from "vitest";
import { aiLang, aiText, credits, describeStep, errorInfo, printCheckLines, privacyUrl } from "@/lib/forkAiStrings";

const ok = (answer: unknown) => ({ ok: true, content: JSON.stringify(answer) });
const failed = (message: string) => ({ ok: false, content: message });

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
    expect(errorInfo("daily_limit", "sl").text).toContain("Poskusite znova pozneje");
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
