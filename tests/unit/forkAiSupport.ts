import { readFileSync } from "node:fs";
// @ts-expect-error: plain .mjs build script
import { buildRuntime, buildToolset } from "../../scripts/fork-ai-toolset.mjs";
import type { Runtime } from "@/lib/forkAiRuntime";

/** The real runtime, built from the real tools module (the files in public/ai are git-ignored, so not read). */
export function realRuntime(): Runtime {
  const { toolset, hash } = buildToolset({ system: readFileSync("docs/ai/editor-builder.md", "utf8").trim(), serverSource: readFileSync("scripts/layerling-mcp-server.mjs", "utf8") });
  return buildRuntime({ toolset, hash }).runtime as Runtime;
}

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });
}
