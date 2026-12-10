#!/usr/bin/env node
/*
 * 3DnaKlik fork: after `next build` has written the static export, before the service worker is generated (it hashes
 * the files). The root layout writes <html lang="en"> for every page; the Slovenian start page (app/sl/page.tsx) is
 * Slovenian, so its file says so before any script runs, for search engines and screen readers alike. The head script
 * sets the same at run time (languageParam.ts), so nothing changes for a visitor.
 */
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

/** The Slovenian page's HTML with its language set. Throws when the export no longer has the attribute to change. */
export function slovenianPage(html) {
  if (!/<html lang="en"/.test(html)) throw new Error('sl/index.html: <html lang="en"> not found; update scripts/fork-export-pages.mjs');
  return html.replace(/<html lang="en"/, '<html lang="sl"');
}

export async function fixExportPages(exportRoot = join(root, "apps", "web", ".next-export")) {
  const file = join(exportRoot, "sl", "index.html");
  await writeFile(file, slovenianPage(await readFile(file, "utf8")));
  console.log("Export: sl/index.html is <html lang=\"sl\">");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await fixExportPages();
}
