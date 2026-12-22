import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { sendBridgeTarget } from "@/lib/sendBridge";
import { precachePaths } from "../../scripts/generate-service-worker.mjs";
import { DEFAULT_WORKPLANE_WORKSPACE } from "@/lib/workplaneSettings";

/* 3DnaKlik fork: the installation's settings, deploy configuration and default plate (README "3DnaKlik fork"). */

const root = path.resolve(__dirname, "../..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

function env(file: string): Record<string, string> {
  return Object.fromEntries(
    read(file)
      .split(/\r?\n/)
      .map((line) => /^([A-Z0-9_]+)=(.*)$/.exec(line.trim()))
      .filter((match): match is RegExpExecArray => Boolean(match))
      .map((match) => [match[1], match[2]]),
  );
}

describe("the 3DnaKlik installation", () => {
  it("offers no install-as-app card inside a frame, where the address bar is not the editor's", () => {
    expect(read("apps/web/src/components/InstallAppHint.tsx")).toMatch(/if \(!offlineAvailable\(\)\) return;\n[^\n]*\n\s*if \(window\.parent !== window\) return;/);
  });

  it("builds and develops with the same settings", () => {
    expect(read("apps/web/.env.development")).toBe(read("apps/web/.env.production"));
  });

  it("links this fork's source, asks no third party and shows no upstream donation link", () => {
    const settings = env("apps/web/.env.production");
    expect(settings.NEXT_PUBLIC_SOURCE_CODE_URL).toBe("https://github.com/flisko/3dnaklik-editor");
    expect(settings.NEXT_PUBLIC_SUPPORT_HINT).toBe("off");
    expect(settings.NEXT_PUBLIC_ANNOUNCEMENTS).toBe("off");
    expect(settings.NEXT_PUBLIC_UPDATE_CHECK).toBe("off");
    expect(settings.NEXT_PUBLIC_SPONSOR_URL).toBeUndefined();
    expect(settings.NEXT_PUBLIC_IMPRINT_URL).toMatch(/^https:\/\/3dnaklik\.si\//);
    expect(settings.NEXT_PUBLIC_PRIVACY_URL).toMatch(/^https:\/\/3dnaklik\.si\//);
  });

  it("talks to 3dnaklik.si only for the AI panel, which is switched on", () => {
    const settings = env("apps/web/.env.production");
    expect(settings.NEXT_PUBLIC_MAIN_SITE_API).toBe("https://3dnaklik.si");
    expect(settings.NEXT_PUBLIC_SLICER_BACKEND_URL).toBe("https://slicerapi.servis-racunalnik.si");
    expect(settings.NEXT_PUBLIC_AI_PANEL).toBe("1");
    expect(read(".gitignore")).toMatch(/^\.env\*\.local$/m);
  });

  it("sends an export to the main site's bridge and receiving page, from the editor as a page of its own", () => {
    const settings = env("apps/web/.env.production");
    const target = sendBridgeTarget({ name: settings.NEXT_PUBLIC_SEND_TARGET_NAME, bridgeUrl: settings.NEXT_PUBLIC_SEND_BRIDGE_URL, receiveUrl: settings.NEXT_PUBLIC_SEND_RECEIVE_URL });
    expect(target?.host).toEqual({ name: "3DnaKlik", accepts: ["stl", "3mf"] });
    expect(target?.bridgeUrl).toBe("https://3dnaklik.si/embed/editor-bridge");
    expect(target?.receiveUrl("sl")).toBe("https://3dnaklik.si/sl/tools/3d-editor/receive");
    expect(target?.receiveUrl("en")).toBe("https://3dnaklik.si/en/tools/3d-editor/receive");
    // On the page: upstream's link when something frames it, ours when nothing does.
    expect(read("apps/web/src/app/page.tsx")).toMatch(/createEmbedHostLink\(window, setEmbedHost, \{[\s\S]{0,600}?\}\) \?\? createSendBridgeLink\(setEmbedHost\)/);
  });

  it("deploys the static export, framable only by 3dnaklik.si, open to search, with only versioned files cached for good", () => {
    const vercel = JSON.parse(read("vercel.json"));
    expect(vercel).toMatchObject({ framework: null, installCommand: "npm ci", buildCommand: "npm run export", outputDirectory: "apps/web/.next-export" });
    const all = vercel.headers.find((rule: { source: string }) => rule.source === "/(.*)").headers;
    expect(all).toContainEqual({ key: "Content-Security-Policy", value: "frame-ancestors 'self' https://3dnaklik.si https://*.3dnaklik.si" });
    // Search: no header keeps the site out (README "Start page and search"); the second view's empty helper page stays out.
    expect(all.some((header: { key: string }) => header.key === "X-Robots-Tag")).toBe(false);
    expect(vercel.headers.find((rule: { source: string }) => rule.source === "/view.html").headers).toEqual([{ key: "X-Robots-Tag", value: "noindex" }]);
    const robots = read("apps/web/public/robots.txt");
    expect(robots).toMatch(/^User-agent: \*\nAllow: \/$/m);
    expect(robots).not.toMatch(/^Disallow:/m);
    expect(robots).toContain("Sitemap: https://tools.3dnaklik.si/sitemap.xml");
    // The Slovenian start page lives in /sl/, and the app finds manifold.js, OCCT and store.php next to the page:
    // files that are not in /sl/ come from the root (Vercel serves a file that exists before it rewrites).
    expect(vercel.rewrites).toEqual([{ source: "/sl/:path+", destination: "/:path+" }]);
    const immutable = vercel.headers.filter((rule: { headers: { value: string }[] }) => rule.headers.some((header) => /immutable/.test(header.value)));
    expect(immutable.map((rule: { source: string }) => rule.source).sort()).toEqual(["/_next/static/(.*)", "/occt/:version(\\d+\\.\\d+\\.\\d+)/:file*"]);
    expect(JSON.parse(read("package.json")).engines.node).toBe(">=22.18");
  });

  it("keeps every address vercel.json redirects away out of the offline copy, or the service worker never installs", () => {
    const redirected: string[] = JSON.parse(read("vercel.json")).redirects.map((rule: { source: string }) => rule.source);
    expect(redirected).toEqual(["/support.html", "/logos.html"]);
    expect(precachePaths(["index.html", ...redirected.map((source) => source.slice(1))])).toEqual(["/"]);
  });

  it("leaves the landing's films out of the offline copy and out of the service worker's way", () => {
    expect(precachePaths(["index.html", "assets/3dnaklik/landing/ai-build-en.mp4", "assets/3dnaklik/landing/ai-build-en.webp"])).toEqual([
      "/",
      "/assets/3dnaklik/landing/ai-build-en.webp",
    ]);
    expect(read("scripts/generate-service-worker.mjs")).toContain('url.pathname.endsWith(".mp4")');
  });

  it("starts a new design on the H2C's plate as 3dnaklik.si states it, no larger", () => {
    expect(DEFAULT_WORKPLANE_WORKSPACE.width).toBeLessThanOrEqual(325);
    expect(DEFAULT_WORKPLANE_WORKSPACE.depth).toBeLessThanOrEqual(320);
    expect([DEFAULT_WORKPLANE_WORKSPACE.width, DEFAULT_WORKPLANE_WORKSPACE.depth]).toEqual([325, 320]);
    // No printer preset: the H2C preset says 330 x 320 x 325 mm, more than the site promises.
    expect(DEFAULT_WORKPLANE_WORKSPACE.printer).toBe("");
  });
});
