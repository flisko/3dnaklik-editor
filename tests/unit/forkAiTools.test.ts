import { describe, expect, it, vi } from "vitest";
// @ts-expect-error: plain .mjs module
import { flattenShapeSettings, lookupShapeSettings } from "../../scripts/layerling-mcp-shape-settings.mjs";
// @ts-expect-error: plain .mjs tool list
import { tools as mcpTools } from "../../scripts/layerling-mcp-tools.mjs";
import { executeToolCall, type ImageScaler } from "@/lib/forkAiTools";
import { realRuntime } from "./forkAiSupport";

const runtime = realRuntime();
const call = (name: string, input: Record<string, unknown> = {}) => ({ id: `u-${name}`, name, input });
const props = (name: string) => mcpTools.find((tool: { name: string }) => tool.name === `layerling_${name}`).inputSchema.properties;

describe("executeToolCall", () => {
  it("maps read_scene and paint, and keeps other names, with the toolset's timeout", async () => {
    const run = vi.fn(async () => ({ ok: 1 }));
    await executeToolCall(call("read_scene"), runtime, run);
    await executeToolCall(call("paint", { a: 1 }), runtime, run);
    await executeToolCall(call("list_objects"), runtime, run);
    expect(run.mock.calls.map((c: unknown[]) => c[0])).toEqual(["get_scene", "paint_object", "list_objects"]);
    expect(run.mock.calls[1]).toEqual(["paint_object", { a: 1 }, { timeoutMs: runtime.timeouts.paint ?? 15000 }]);
    expect(run.mock.calls[0][2]).toEqual({ timeoutMs: runtime.timeouts.read_scene ?? 15000 });
  });

  it("answers shape_settings locally, as the real lookup does", async () => {
    const run = vi.fn();
    const result = await executeToolCall(call("shape_settings", { kind: "cylinder" }), runtime, run);
    expect(run).not.toHaveBeenCalled();
    expect(result.content).toBe(JSON.stringify(lookupShapeSettings(runtime.settings.schema, runtime.settings.kinds, "cylinder", undefined)));
    expect(result.mutated).toBe(false);
  });

  it("flattens create_shape settings like the server and defaults the kind to box", async () => {
    const run = vi.fn(async () => ({ id: "o1" }));
    const input = { kind: "cylinder", width: 10, settings: { sides: 12 } };
    const result = await executeToolCall(call("create_shape", input), runtime, run);
    expect(run.mock.calls[0][1]).toEqual(flattenShapeSettings(input, { schema: runtime.settings.schema, toolProperties: props("create_shape"), kind: "cylinder" }));
    expect(run.mock.calls[0][1]).not.toHaveProperty("settings");
    expect(result.mutated).toBe(true);
    const noKind = await executeToolCall(call("create_shape", { settings: { nonsense: 1 } }), runtime, run);
    expect(noKind.ok).toBe(false);
    expect(noKind.content).toContain("Unknown setting: nonsense");
    expect(noKind.content).toContain("Settings of box");
  });

  it("looks up the object's kind with list_objects only for an unknown update_object setting", async () => {
    const run = vi.fn(async (action: string) => (action === "list_objects" ? { objects: [{ id: "o1", kind: "cylinder" }] } : { ok: 1 }));
    const fine = await executeToolCall(call("update_object", { id: "o1", settings: { sides: 8 } }), runtime, run);
    expect(fine.ok).toBe(true);
    expect(run.mock.calls.map((c: unknown[]) => c[0])).toEqual(["update_object"]);
    run.mockClear();
    const longError = await executeToolCall(call("list_objects"), runtime, async () => { throw new Error("e".repeat(25000)); });
    expect(longError.content.length).toBeLessThanOrEqual(20000);
    const bad = await executeToolCall(call("update_object", { id: "o1", settings: { nonsense: 1 } }), runtime, run);
    expect(run.mock.calls.map((c: unknown[]) => c[0])).toEqual(["list_objects"]);
    expect(bad.ok).toBe(false);
    expect(bad.content).toContain("Settings of cylinder");
  });

  it("forces clean:true on capture_image, scales it and keeps the data out of content", async () => {
    const run = vi.fn(async () => ({ face: "front", clean: true, dataUrl: `data:image/png;base64,${"A".repeat(200)}`, bytesApprox: 150 }));
    const scale: ImageScaler = vi.fn(async () => ({ mediaType: "image/jpeg", data: "SMALL" }));
    const result = await executeToolCall(call("capture_image", { face: "front", clean: false }), runtime, run, scale);
    expect(run.mock.calls[0][1]).toEqual({ face: "front", clean: true });
    expect(scale).toHaveBeenCalledWith(expect.stringContaining("data:image/png"), 768);
    expect(result.image).toEqual({ mediaType: "image/jpeg", data: "SMALL" });
    expect(result.content).not.toContain("AAAA");
    expect(JSON.parse(result.content)).toEqual({ face: "front", clean: true, bytesApprox: 150 });
    expect(result.mutated).toBe(false);
  });

  it("refuses a name that is not a tool of the toolset and runs nothing (ruling 24)", async () => {
    const run = vi.fn(async () => ({ ok: 1 }));
    // Editor commands Claude must never reach, an excluded tool, a raw command name and a made-up one.
    for (const name of ["clear_history", "open_project", "open_backup", "import_file", "remove_attachment", "get_scene", "paint_object", "nonsense"]) {
      const result = await executeToolCall(call(name), runtime, run);
      expect(result).toEqual({ toolUseId: `u-${name}`, ok: false, content: "This tool is not available.", mutated: false });
    }
    expect(run).not.toHaveBeenCalled();
    // A deferred tool on the list still runs.
    expect(runtime.tools).toContain("make_lid");
    expect((await executeToolCall(call("make_lid"), runtime, run)).ok).toBe(true);
    expect(run.mock.calls.map((c: unknown[]) => c[0])).toEqual(["make_lid"]);
  });

  it("answers shape_settings locally even with a list that leaves it out", async () => {
    const run = vi.fn();
    const result = await executeToolCall(call("shape_settings", { kind: "box" }), { ...runtime, tools: [] }, run);
    expect(result.ok).toBe(true);
    expect(run).not.toHaveBeenCalled();
  });

  it("trims long answers and turns errors and timeouts into ok:false", async () => {
    const long = await executeToolCall(call("list_objects"), runtime, async () => ({ text: "x".repeat(30000) }));
    expect(long.content.length).toBeLessThanOrEqual(20000);
    expect(long.content).toMatch(/…\[trimmed \d+ characters\]$/);
    const bad = await executeToolCall(call("list_objects"), runtime, async () => { throw new Error("No object with the id z"); });
    expect(bad).toMatchObject({ toolUseId: "u-list_objects", ok: false, content: "No object with the id z", mutated: false });
    const none = await executeToolCall(call("capture_image"), runtime, async () => ({ dataUrl: "" }), async () => ({ mediaType: "image/jpeg", data: "" }));
    expect(none.ok).toBe(false);
  });
});
