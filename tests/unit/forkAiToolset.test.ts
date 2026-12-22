import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error: plain .mjs build script
import { CORE_TOOLS, EXCLUDED_TOOLS, READ_ONLY_TOOLS, buildRuntime, buildToolset, writeToolset } from "../../scripts/fork-ai-toolset.mjs";
// @ts-expect-error: plain .mjs tool list
import { creatableShapeKinds, lookupSettingSchema, tools as mcpTools } from "../../scripts/layerling-mcp-tools.mjs";

const serverSource = readFileSync("scripts/layerling-mcp-server.mjs", "utf8");
const system = readFileSync("docs/ai/editor-builder.md", "utf8").trim();
const build = () => buildToolset({ system, serverSource });

type Tool = { name: string; description: string; input_schema: any; defer_loading?: true };

describe("fork AI toolset", () => {
  it("is deterministic and the hash is the sha256 prefix of the bytes", () => {
    const a = build();
    const b = build();
    expect(a.bytes.equals(b.bytes)).toBe(true);
    expect(a.hash).toBe(createHash("sha256").update(a.bytes).digest("hex").slice(0, 16));
    expect(a.hash).toMatch(/^[0-9a-f]{16}$/);
    expect(a.bytes.toString("utf8")).not.toContain(a.hash);
    expect(JSON.parse(a.bytes.toString("utf8"))).toMatchObject({ version: 1, system });
  });

  it("leaves the excluded tools out and names without the prefix", () => {
    const tools: Tool[] = build().toolset.tools;
    const names = tools.map((tool) => tool.name);
    for (const name of EXCLUDED_TOOLS) expect(names).not.toContain(name);
    for (const name of names) expect(name).not.toMatch(/^layerling_/);
    const real = mcpTools.map((tool: { name: string }) => tool.name.replace(/^layerling_/, ""));
    for (const name of [...EXCLUDED_TOOLS, ...CORE_TOOLS, ...READ_ONLY_TOOLS]) expect(real).toContain(name);
    expect(names.length).toBe(real.length - EXCLUDED_TOOLS.length);
  });

  it("loads the core tools up front and defers every other one", () => {
    const tools: Tool[] = build().toolset.tools;
    for (const tool of tools) {
      if (CORE_TOOLS.includes(tool.name)) expect(tool.defer_loading).toBeUndefined();
      else expect(tool.defer_loading).toBe(true);
    }
    expect(tools.filter((tool) => !tool.defer_loading).map((tool) => tool.name).sort()).toEqual([...CORE_TOOLS].sort());
  });

  it("carries none of the browser's own arguments in any schema", () => {
    const text = JSON.stringify(build().toolset.tools);
    expect(text).not.toMatch(/editorNumber|editorId|timeoutMs/);
    for (const tool of build().toolset.tools as Tool[]) {
      expect(Object.keys(tool).sort()).toEqual(tool.defer_loading ? ["defer_loading", "description", "input_schema", "name"] : ["description", "input_schema", "name"]);
      expect(tool.input_schema.type).toBe("object");
    }
  });

  it("says the capture is clean", () => {
    const capture = (build().toolset.tools as Tool[]).find((tool) => tool.name === "capture_image")!;
    expect(capture.description).toMatch(/taken clean/);
  });

  it("keeps the core tools under 100 000 bytes", () => {
    const core = (build().toolset.tools as Tool[]).filter((tool) => !tool.defer_loading);
    expect(Buffer.byteLength(JSON.stringify(core))).toBeLessThan(100_000);
  });

  it("keeps the system text short enough", () => {
    expect(system.length).toBeLessThan(12_000);
    expect(system).not.toMatch(/editorNumber|layerling_/);
  });

  it("agrees with the timeouts in the MCP server", () => {
    const { timeouts, tools } = build().toolset as { timeouts: Record<string, number>; tools: Tool[] };
    const names = new Set(tools.map((tool) => tool.name));
    // Read on its own here: one case per tool, the largest number in its bridgeCommand call.
    const expected: Record<string, number> = {};
    for (const block of serverSource.split(/\n\s*case "layerling_/).slice(1)) {
      const name = block.slice(0, block.indexOf('"'));
      const call = /return bridgeCommand\(([^\n]*)\);/.exec(block)?.[1];
      if (!call || !names.has(name)) continue;
      const numbers = [...call.matchAll(/\b\d{4,}\b/g)].map((number) => Number(number[0]));
      if (numbers.length > 0) expected[name] = Math.max(...numbers);
    }
    expect(timeouts).toEqual(expected);
    expect(timeouts.split_objects).toBe(240_000);
    expect(timeouts.hollow_object).toBe(780_000);
    expect(timeouts.check_print).toBe(180_000);
    for (const name of Object.keys(timeouts)) expect(names.has(name)).toBe(true);
  });

  it("lists read-only tools that are all included", () => {
    const { readOnlyTools, tools } = build().toolset as { readOnlyTools: string[]; tools: Tool[] };
    const names = new Set(tools.map((tool) => tool.name));
    expect(readOnlyTools.length).toBeGreaterThan(0);
    for (const name of readOnlyTools) expect(names.has(name)).toBe(true);
    const mutating = ["create_shape", "update_object", "group_objects", "boolean_cut", "align_objects", "mate_faces", "place_on_face", "array_objects", "apply_edge_treatment", "hollow_object", "delete_objects"];
    for (const name of mutating) expect(readOnlyTools).not.toContain(name);
  });

  it("names no unknown tool in an included description", () => {
    const real = new Set(mcpTools.map((tool: { name: string }) => tool.name.replace(/^layerling_/, "")));
    const included = new Set((build().toolset.tools as Tool[]).map((tool) => tool.name));
    const unknown = new Set<string>();
    for (const tool of build().toolset.tools as Tool[]) {
      const text = JSON.stringify([tool.description, tool.input_schema]);
      for (const name of real as Set<string>) {
        if (!included.has(name) && new RegExp(`(?<![A-Za-z0-9_])${name}(?![A-Za-z0-9_])`).test(text)) unknown.add(name);
      }
    }
    for (const name of unknown) expect(EXCLUDED_TOOLS).toContain(name);
  });

  it("builds a deterministic runtime file that mirrors the toolset", () => {
    const { toolset, hash } = build();
    const a = buildRuntime({ toolset, hash });
    const b = buildRuntime({ toolset, hash });
    expect(a.bytes.equals(b.bytes)).toBe(true);
    expect(a.hash).toBe(createHash("sha256").update(a.bytes).digest("hex").slice(0, 16));
    expect(a.bytes.length).toBeLessThan(270_000);
    const runtime = JSON.parse(a.bytes.toString("utf8"));
    expect(runtime.version).toBe(1);
    expect(runtime.toolset).toBe(hash);
    expect(runtime.tools).toEqual((toolset.tools as Tool[]).map((tool) => tool.name).sort());
    expect(runtime.timeouts).toEqual(toolset.timeouts);
    expect(runtime.readOnlyTools).toEqual(toolset.readOnlyTools);
    expect(runtime.settings.kinds).toEqual(creatableShapeKinds);
    expect(runtime.settings.schema).toEqual(JSON.parse(JSON.stringify(lookupSettingSchema)));
    const props = (name: string) => mcpTools.find((tool: { name: string }) => tool.name === `layerling_${name}`).inputSchema.properties;
    expect(runtime.settings.toolProperties.create_shape).toEqual(props("create_shape"));
    expect(runtime.settings.toolProperties.update_object).toEqual(props("update_object"));
  });

  // Ruling 24: the browser runs only these names. A tool added by an upstream sync of the MCP tool list fails here
  // until it is reviewed and added on purpose (or put in EXCLUDED_TOOLS); deferred tools count too.
  it("includes exactly the reviewed tools, and the runtime lists the same names", () => {
    const { toolset, hash } = build();
    const included = (toolset.tools as Tool[]).map((tool) => tool.name).sort();
    expect(included).toEqual([
      "add_guide_lines", "add_reference_points", "add_to_group", "align_objects", "apply_edge_treatment", "array_objects", "boolean_cut",
      "build_plates", "bundle_objects", "capture_image", "change_edge_treatment", "check_clearance", "check_layers",
      "check_print", "close_group", "cookie_cutter", "create_energy_chain", "create_fan", "create_folding_handle", "create_qr_code",
      "create_sbc_board", "create_shape", "create_tool_insert", "cut_out", "delete_faces", "delete_objects",
      "estimate_print", "flexi_joints", "group_objects", "hide_others", "hollow_object", "hull_objects", "inspect_errors",
      "intersect_objects", "lay_flat", "layer_icon", "layer_text", "list_edges", "list_faces", "list_guide_lines", "list_objects",
      "list_reference_points", "loft_sketches", "magnet_pocket", "make_cable_channel", "make_exact", "make_lid",
      "make_mold", "mate_faces", "measure_angle", "measure_section", "measurements", "move_object", "offset_object",
      "open_group", "paint", "perforate_face", "place_on_face", "printer_play", "punch", "push_face", "read_scene",
      "reference_image", "remove_guide_lines", "remove_reference_points", "scale_objects", "select_objects", "separate_parts",
      "set_section_view", "set_workplane", "shape_settings", "show_overhangs", "show_workplane", "simplify_mesh",
      "sketch_from_face", "sketch_from_outline", "sketch_from_section", "split_bolt", "split_objects", "stencil_bridges",
      "support_rib", "sweep_sketch", "take_out_of_group", "take_rotation_as_zero", "text_block", "texture_surface",
      "thread_insert", "ungroup_objects", "update_object", "wrap_around_cylinder",
    ]);
    expect(buildRuntime({ toolset, hash }).runtime.tools).toEqual(included);
    for (const name of EXCLUDED_TOOLS) expect(included).not.toContain(name);
  });

  it("writes the files, the pointer, and removes older files", async () => {
    const dir = await mkdtemp(join(tmpdir(), "ai-toolset-"));
    await writeFile(join(dir, "toolset-0123456789abcdef.json"), "{}");
    await writeFile(join(dir, "runtime-0123456789abcdef.json"), "{}");
    const { hash, file, runtimeFile, runtimeHash } = await writeToolset(dir);
    expect((await readdir(dir)).sort()).toEqual([file, runtimeFile, "toolset.json"].sort());
    expect(runtimeFile).toBe(`runtime-${runtimeHash}.json`);
    const runtimeBytes = await readFile(join(dir, runtimeFile));
    expect(createHash("sha256").update(runtimeBytes).digest("hex").slice(0, 16)).toBe(runtimeHash);
    expect(JSON.parse(await readFile(join(dir, "toolset.json"), "utf8"))).toEqual({ hash, runtime: runtimeFile });
    const bytes = await readFile(join(dir, file));
    expect(createHash("sha256").update(bytes).digest("hex").slice(0, 16)).toBe(hash);
  });
});
