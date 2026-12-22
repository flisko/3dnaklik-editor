#!/usr/bin/env node
/*
 * 3DnaKlik fork: the AI toolset, built from the editor's own MCP tool list.
 *
 * The 3dnaklik.si backend fetches /ai/toolset-<hash>.json from the editor's site and sends its tools and `system` to
 * Claude, which then builds models inside the open editor tab. Written next to the guide and the tutorials (npm run
 * guide, npm run export):
 *
 *   apps/web/public/ai/toolset-<hash>.json   the toolset; <hash> is the first 16 hex of the sha256 of its bytes
 *   apps/web/public/ai/toolset.json          {"hash":"<hash>"}, the pointer the editor reads
 *
 * apps/web/public/ai/runtime-<hash2>.json carries what the browser needs to run tool calls without loading the tools
 * module (the toolset's tool names, timeouts, read-only tools, shape settings); the pointer then reads
 * {"hash","runtime"}. The browser refuses a tool call whose name is not on that list (ruling 24), so EXCLUDED_TOOLS
 * below is not the only guard: an editor command no tool names can never be run by Claude.
 * Older toolset-*.json and runtime-*.json files are removed. The output folder is generated, not kept in Git. The timeouts are read from
 * scripts/layerling-mcp-server.mjs callTool, so a change there reaches the toolset without a second table.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { creatableShapeKinds, lookupSettingSchema, tools as mcpTools } from "./layerling-mcp-tools.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(root, "apps", "web", "public", "ai");
const PREFIX = "layerling_";

/** The tools whose descriptions are loaded up front; every other included tool is found by tool search. */
export const CORE_TOOLS = [
  "read_scene", "list_objects", "create_shape", "update_object", "shape_settings", "group_objects", "boolean_cut",
  "align_objects", "mate_faces", "place_on_face", "array_objects", "list_edges", "apply_edge_treatment", "hollow_object",
  "check_print", "capture_image",
];

/** Left out entirely: the editor tab, files, notes, history, attachments, imports, custom shapes, views and fonts. */
export const EXCLUDED_TOOLS = [
  "list_editors", "open_editor", "rename_project", "save_project", "open_project", "export_mesh", "export_drawing",
  "export_section_svg",
  "list_notes", "wait_for_notes", "add_note", "update_note", "remove_notes",
  "set_history_view", "restore_from_history", "delete_history_steps", "clear_history", "list_backups", "open_backup",
  "list_attachments", "get_attachment", "add_attachment", "rename_attachment", "remove_attachment",
  "import_file", "import_mesh",
  "save_custom_shape", "insert_custom_shape", "delete_custom_shape", "list_custom_shapes",
  "focus_mode", "view_mode", "detail_level", "saved_view",
  "new_design_from_selection", // opens another design: the build would go on in the wrong one
  "add_font", "list_fonts",
];

/** Included tools that never change the design (set_section_view and show_workplane change the view only). */
export const READ_ONLY_TOOLS = [
  "read_scene", "list_objects", "shape_settings", "list_edges", "list_faces", "check_print", "check_layers",
  "check_clearance", "show_overhangs", "estimate_print", "measure_section", "measurements", "measure_angle",
  "capture_image", "inspect_errors", "list_reference_points", "list_guide_lines", "select_objects", "set_section_view", "show_workplane",
];

/** Arguments the browser fills in itself, so Claude never sees them. */
const HIDDEN_PROPERTIES = ["editorNumber", "editorId", "timeoutMs"];

const CAPTURE_NOTE = " Here the picture is always taken clean: the bodies only, without handles, selection frames or guides.";

const DEFAULT_TIMEOUT_MS = 15000;

/** Keys in a fixed order, at every depth, so the same input always gives the same bytes. */
function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortKeys(value[key])]));
  }
  return value;
}

/** The milliseconds per tool name, read from the server's callTool (names without the prefix, 15000 left out). */
export function parseTimeouts(serverSource) {
  const timeouts = {};
  // A comment may stand between the case and its call.
  const pattern = /case "layerling_([a-z_]+)":\s*\n(?:\s*\/\/[^\n]*\n)*\s*return bridgeCommand\("[a-z_]+",[^\n]*\);/g;
  for (const match of serverSource.matchAll(pattern)) {
    const call = match[0].slice(match[0].indexOf("return bridgeCommand"));
    // Everything after the second argument: a number, or a ternary on the arguments (the larger value counts).
    const rest = call.replace(/^return bridgeCommand\("[a-z_]+",\s*(?:[^,()]|\([^()]*\))*/, "");
    const values = [...rest.matchAll(/\b(\d{4,})\b/g)].map((number) => Number(number[1]));
    if (values.length > 0) timeouts[match[1]] = Math.max(...values);
  }
  return timeouts;
}

/** Tool names written as layerling_<tool> in a text become <tool>, as the toolset names them. */
function unprefix(text, names) {
  return text
    .replace(/\blayerling_ungroup\b(?!_)/g, "ungroup_objects") // a short form in one upstream description
    .replace(/\blayerling_([a-z_]+)/g, (whole, name) => (names.has(name) ? name : whole));
}

function cleanSchema(value, names) {
  if (Array.isArray(value)) return value.map((entry) => cleanSchema(entry, names));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, cleanSchema(entry, names)]));
  }
  return typeof value === "string" ? unprefix(value, names) : value;
}

function toolDefinition(tool, names) {
  const name = tool.name.slice(PREFIX.length);
  const schema = cleanSchema(tool.inputSchema, names);
  for (const key of HIDDEN_PROPERTIES) delete schema.properties?.[key];
  if (Array.isArray(schema.required)) {
    schema.required = schema.required.filter((key) => !HIDDEN_PROPERTIES.includes(key));
    if (schema.required.length === 0) delete schema.required;
  }
  let description = unprefix(tool.description, names);
  if (name === "capture_image") description += CAPTURE_NOTE;
  const definition = { name, description, input_schema: schema };
  if (!CORE_TOOLS.includes(name)) definition.defer_loading = true;
  return definition;
}

/**
 * The toolset and its bytes. Pure: the same inputs give the same bytes and so the same hash.
 * @param {{ tools?: any[], system: string, serverSource: string }} input
 */
export function buildToolset({ tools = mcpTools, system, serverSource }) {
  const names = new Set(tools.map((tool) => tool.name.slice(PREFIX.length)));
  const included = tools.filter((tool) => !EXCLUDED_TOOLS.includes(tool.name.slice(PREFIX.length)));
  const includedNames = new Set(included.map((tool) => tool.name.slice(PREFIX.length)));
  const allTimeouts = parseTimeouts(serverSource);
  const timeouts = {};
  for (const name of Object.keys(allTimeouts).sort()) {
    if (includedNames.has(name) && allTimeouts[name] !== DEFAULT_TIMEOUT_MS) timeouts[name] = allTimeouts[name];
  }
  const toolset = {
    version: 1,
    system,
    tools: included.map((tool) => toolDefinition(tool, names)),
    readOnlyTools: READ_ONLY_TOOLS.filter((name) => includedNames.has(name)),
    timeouts,
  };
  const bytes = Buffer.from(`${JSON.stringify(sortKeys(toolset))}\n`, "utf8");
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  return { toolset, bytes, hash };
}

/**
 * The browser's runtime file: bytes and the first 16 hex of their sha256 (contract section 3). `tools` names every tool
 * of the toolset, deferred ones included, sorted: the only names the browser runs (ruling 24).
 */
export function buildRuntime({ toolset, hash, tools = mcpTools, schema = lookupSettingSchema, kinds = creatableShapeKinds }) {
  const properties = (name) => tools.find((tool) => tool.name === `${PREFIX}${name}`).inputSchema.properties;
  const runtime = {
    version: 1,
    toolset: hash,
    tools: toolset.tools.map((tool) => tool.name).sort(),
    timeouts: toolset.timeouts,
    readOnlyTools: toolset.readOnlyTools,
    settings: { schema, kinds, toolProperties: { create_shape: properties("create_shape"), update_object: properties("update_object") } },
  };
  const bytes = Buffer.from(`${JSON.stringify(sortKeys(runtime))}\n`, "utf8");
  return { runtime, bytes, hash: createHash("sha256").update(bytes).digest("hex").slice(0, 16) };
}

export async function writeToolset(dir = outDir) {
  const system = (await readFile(join(root, "docs", "ai", "editor-builder.md"), "utf8")).trim();
  const serverSource = await readFile(join(root, "scripts", "layerling-mcp-server.mjs"), "utf8");
  const { toolset, bytes, hash } = buildToolset({ system, serverSource });
  const runtime = buildRuntime({ toolset, hash });
  await mkdir(dir, { recursive: true });
  const file = `toolset-${hash}.json`;
  await writeFile(join(dir, file), bytes);
  const runtimeFile = `runtime-${runtime.hash}.json`;
  await writeFile(join(dir, runtimeFile), runtime.bytes);
  await writeFile(join(dir, "toolset.json"), `${JSON.stringify({ hash, runtime: runtimeFile })}\n`);
  for (const old of await readdir(dir)) {
    if (/^(toolset|runtime)-[0-9a-f]+\.json$/.test(old) && old !== file && old !== runtimeFile) await rm(join(dir, old));
  }
  return { hash, file, runtimeFile, runtimeHash: runtime.hash };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { hash, file, runtimeFile } = await writeToolset();
  console.log(`AI toolset: ${file} (${hash}), ${runtimeFile}`);
}
