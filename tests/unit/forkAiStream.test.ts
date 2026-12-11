import { describe, expect, it } from "vitest";
import { foldSteps, foldStream, lastPicture, pictureUrl, printBadge, stepKind, streamLines, VISIBLE_STEPS, type BuildEntry, type StepKind } from "@/lib/forkAiStream";
import type { ToolCall, ToolOutcome } from "@/lib/forkAiTools";

const call = (name: string, input: Record<string, unknown> = {}, id = name): ToolCall => ({ id, name, input });
const ok = (answer: unknown, id = "x"): ToolOutcome => ({ toolUseId: id, ok: true, content: JSON.stringify(answer), mutated: false });

describe("the build stream", () => {
  it("gives each step its kind, for its icon", () => {
    const cases: [ToolCall, StepKind][] = [
      [call("create_shape", { kind: "box" }), "shape"],
      [call("create_shape", { kind: "cylinder", hole: true }), "hole"],
      [call("create_shape", { kind: "cylinder", hole: false }), "shape"],
      [call("create_fan"), "shape"],
      [call("create_qr_code"), "shape"],
      [call("text_block"), "shape"],
      [call("hollow_object"), "walls"],
      [call("make_lid"), "walls"],
      [call("apply_edge_treatment"), "edges"],
      [call("change_edge_treatment"), "edges"],
      [call("array_objects"), "repeat"],
      [call("group_objects"), "combine"],
      [call("boolean_cut"), "combine"],
      [call("intersect_objects"), "combine"],
      [call("hull_objects"), "combine"],
      [call("capture_image"), "look"],
      [call("check_print"), "check"],
      [call("check_clearance"), "check"],
      [call("check_layers"), "check"],
      [call("move_object"), "other"],
      [call("read_scene"), "other"],
      [call("update_object"), "other"],
    ];
    for (const [step, kind] of cases) expect([step.name, stepKind(step)]).toEqual([step.name, kind]);
  });

  it("folds all but the last six steps, unless expanded", () => {
    expect(VISIBLE_STEPS).toBe(6);
    const ten = Array.from({ length: 10 }, (_, index) => index);
    expect(foldSteps(ten)).toEqual({ hidden: 4, shown: [4, 5, 6, 7, 8, 9] });
    expect(foldSteps(ten, VISIBLE_STEPS, true)).toEqual({ hidden: 0, shown: ten });
    expect(foldSteps([1, 2, 3])).toEqual({ hidden: 0, shown: [1, 2, 3] });
    expect(foldSteps(ten, 3)).toEqual({ hidden: 7, shown: [7, 8, 9] });
  });

  it("reads the print-check badge from the last successful check of the build", () => {
    const issues = { scope: "design", floating: [{ name: "Pin" }], openMeshes: [{ name: "Shell" }] };
    const clean = { scope: "design", floating: [], overhangs: { areaMm2: 0 } };
    // The first check found problems, Claude fixed them, the last check is clean.
    expect(printBadge([
      { call: call("check_print", {}, "c1"), result: ok(issues) },
      { call: call("create_shape", { kind: "box" }, "c2"), result: ok({}) },
      { call: call("check_print", {}, "c3"), result: ok(clean) },
    ])).toEqual({ ok: true });
    const two = printBadge([{ call: call("check_print"), result: ok(issues) }]);
    expect(two).toMatchObject({ ok: false, count: 2 });
    expect(two && !two.ok ? two.names : []).toEqual(["1 part floats above the plate.", "1 body has an open mesh."]);
    expect(printBadge([{ call: call("check_print"), result: ok(issues) }], "sl")).toMatchObject({ ok: false, count: 2, names: ["Deli, ki lebdijo nad ploščo: 1.", "Odprte mreže: 1."] });
    // A failed check, or one still running, is no answer; the last successful one is.
    expect(printBadge([
      { call: call("check_print", {}, "c1"), result: ok(clean) },
      { call: call("check_print", {}, "c2"), result: { toolUseId: "c2", ok: false, content: "Timed out", mutated: false } },
      { call: call("check_print", {}, "c3") },
    ])).toEqual({ ok: true });
    // No check, no badge.
    expect(printBadge([{ call: call("create_shape", { kind: "box" }), result: ok({}) }])).toBeNull();
    expect(printBadge([])).toBeNull();
    // A check of the selected objects only says nothing about the whole design.
    expect(printBadge([{ call: call("check_print"), result: ok({ scope: "selection" }) }])).toBeNull();
  });

  it("gives a badge only for a check of the whole design, with nothing changed after it", () => {
    const clean = { scope: "design", floating: [], overhangs: { areaMm2: 0 } };
    const changed = (id: string): ToolOutcome => ({ ...ok({}, id), mutated: true });
    // Claude passed ids (LayerlingEditor answers scope "ids"): a subset, whatever it found.
    expect(printBadge([{ call: call("check_print"), result: ok({ scope: "ids", floating: [] }) }])).toBeNull();
    expect(printBadge([{ call: call("check_print"), result: ok({ scope: "ids", floating: [{}] }) }])).toBeNull();
    // A subset check after a whole one leaves the whole one standing.
    expect(printBadge([
      { call: call("check_print", {}, "c1"), result: ok(clean) },
      { call: call("check_print", { ids: ["a"] }, "c2"), result: ok({ scope: "ids", floating: [{}] }) },
    ])).toEqual({ ok: true });
    // The design changed after the check: its answer is stale.
    expect(printBadge([
      { call: call("check_print", {}, "c1"), result: ok(clean) },
      { call: call("hollow_object", { thickness: 2 }, "c2"), result: changed("c2") },
    ])).toBeNull();
    // Looking, or a step that failed (and changed nothing), does not make it stale.
    expect(printBadge([
      { call: call("check_print", {}, "c1"), result: ok(clean) },
      { call: call("capture_image", {}, "c2"), result: ok({}, "c2") },
      { call: call("boolean_cut", {}, "c3"), result: { toolUseId: "c3", ok: false, content: "No holes", mutated: false } },
    ])).toEqual({ ok: true });
    // A change, then a new whole check: that check is the answer.
    expect(printBadge([
      { call: call("check_print", {}, "c1"), result: ok({ scope: "design", floating: [{}] }) },
      { call: call("create_shape", { kind: "box" }, "c2"), result: changed("c2") },
      { call: call("check_print", {}, "c3"), result: ok(clean) },
    ])).toEqual({ ok: true });
  });

  it("gives no badge for an answer it cannot read", () => {
    const answer = (content: string) => printBadge([{ call: call("check_print"), result: { toolUseId: "x", ok: true, content, mutated: false } }]);
    for (const content of ["[]", "{}", "null", "3", "\"ok\"", "not json", JSON.stringify({ scope: "design" }), JSON.stringify({ scope: "design", warnings: 0 }), JSON.stringify([{ scope: "design", floating: [] }])]) {
      expect([content, answer(content)]).toEqual([content, null]);
    }
  });

  it("finds the last picture of the build, and makes each picture's URL once", () => {
    const image = (data: string) => ({ mediaType: "image/jpeg" as const, data });
    const entries: BuildEntry[] = [
      { key: "a", kind: "step", call: call("capture_image", {}, "a"), result: { ...ok({}, "a"), image: image("AAAA") } },
      { key: "b", kind: "step", call: call("capture_image", {}, "b"), result: { ...ok({}, "b"), image: image("BBBB") } },
      { key: "c", kind: "step", call: call("capture_image", {}, "c"), result: { toolUseId: "c", ok: false, content: "No picture", mutated: false } },
      { key: "d", kind: "step", call: call("capture_image", {}, "d") },
    ];
    expect(lastPicture(entries)).toBe("data:image/jpeg;base64,BBBB");
    expect(lastPicture(entries.slice(2))).toBeNull();
    expect(lastPicture([])).toBeNull();
    const picture = image("CCCC");
    expect(pictureUrl(picture)).toBe(pictureUrl(picture));
    expect(pictureUrl(undefined)).toBeNull();
  });

  it("makes the conversation's lines: text, steps with their kind, every picture, repeats counted", () => {
    const image = { mediaType: "image/jpeg" as const, data: "AAAA" };
    const entries: BuildEntry[] = [
      { key: "t1", kind: "text", text: "I'll start with the plate." },
      { key: "a", kind: "step", call: call("create_shape", { kind: "box", width: 60, depth: 20, height: 4 }, "a"), result: ok({}, "a") },
      { key: "b", kind: "step", call: call("read_scene", {}, "b"), result: ok({}, "b") },
      { key: "c", kind: "step", call: call("list_objects", {}, "c"), result: ok({}, "c") },
      { key: "d", kind: "step", call: call("capture_image", {}, "d"), result: { ...ok({}, "d"), image } },
      { key: "e", kind: "step", call: call("capture_image", {}, "e"), result: { ...ok({}, "e"), image } },
      { key: "f", kind: "step", call: call("create_shape", { kind: "cylinder", hole: true }, "f") },
    ];
    const lines = streamLines(entries, "en");
    expect(lines.map((line) => (line.kind === "text" ? line.text : [line.step, line.status, line.text, line.count, line.picture !== null]))).toEqual([
      "I'll start with the plate.",
      ["shape", "ok", "Added a box 60 × 20 × 4 mm", 1, false],
      ["other", "ok", "Looked at the design", 2, false],
      ["look", "ok", "Took a picture", 1, true],
      ["look", "ok", "Took a picture", 1, true],
      ["hole", "running", "Added a cylinder hole", 1, false],
    ]);
    expect(lines[3]).toMatchObject({ picture: "data:image/jpeg;base64,AAAA" });
  });

  it("folds the earlier steps where they were, keeping Claude's text", () => {
    const step = (index: number): BuildEntry => ({ key: `s${index}`, kind: "step", call: call("create_shape", { kind: "box", width: index + 1, depth: 1, height: 1 }, `s${index}`), result: ok({}) });
    const entries: BuildEntry[] = [
      { key: "t1", kind: "text", text: "The plan." },
      step(0), step(1), step(2),
      { key: "t2", kind: "text", text: "Now the holes." },
      step(3), step(4), step(5), step(6), step(7), step(8),
    ];
    const folded = foldStream(streamLines(entries, "en"));
    expect(folded.map((item) => (item.kind === "more" ? `more ${item.steps} from ${item.first}` : item.key))).toEqual([
      "t1", "more 3 from s0", "t2", "s3", "s4", "s5", "s6", "s7", "s8",
    ]);
    expect(foldStream(streamLines(entries, "en"), true).map((item) => item.key)).toEqual(entries.map((entry) => entry.key));
  });
});
