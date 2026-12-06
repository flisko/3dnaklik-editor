import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BRAND_COLORS,
  INK,
  brandColors,
  brandSelector,
  brandSources,
  brandThemeCss,
  contrastRatio,
  oklch,
  readBrandSources,
} from "../../scripts/generate-3dnaklik-theme.mjs";

// 3DnaKlik fork: the brand theme generated from the app's sheets (scripts/generate-3dnaklik-theme.mjs).
const root = path.resolve(__dirname, "../..");
const source = readBrandSources(root);
const generated = brandThemeCss(source);
const rgb = (hex: string) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));

describe("3DnaKlik brand theme", () => {
  it("reads every sheet layout.tsx imports, in order", () => {
    const sheets = brandSources(root);
    expect(sheets[0]).toBe("apps/web/src/app/globals.css");
    expect(sheets).toContain("apps/web/src/app/drawingDimensions.css");
  });

  it("puts upstream's dark ladder on the navy brand tokens", () => {
    expect(brandColors("#1f1912")).toBe(BRAND_COLORS.background);
    expect(brandColors("#2b2116")).toBe(BRAND_COLORS.card);
    expect(brandColors("#33271b")).toBe(BRAND_COLORS.elevated);
    expect(brandColors("#413222")).toBe(BRAND_COLORS.hover);
    expect(brandColors("#f0e7d9")).toBe(BRAND_COLORS.text);
    expect(brandColors("rgba(64, 52, 40, 0.7)")).toMatch(/^rgba\(\d+, \d+, \d+, 0\.7\)$/);
  });

  it("turns the orange accent cyan and leaves functional colours alone", () => {
    expect(brandColors("#dd7906")).toBe(BRAND_COLORS.cyan);
    // Red, green, blue, golden yellow and greys stay.
    for (const color of ["#dc3f36", "#2f9e5b", "#3b82f6", "#ffc93c", "#ffffff", "#000000", "#69d9ff"]) {
      expect(brandColors(color)).toBe(color);
    }
    // Warnings and the tool group keys keep their orange.
    expect(brandColors("#f3a452", { keepAccents: true })).toBe("#f3a452");
    expect(generated).toContain("--filament-amber:#ff9e2c");
    expect(generated).toContain("--filament-cobalt:#cf7211");
    // Upstream's cream panel text is a tint, not a golden yellow: it turns as cool as the text.
    const cream = oklch(rgb(brandColors("#e7c896")));
    expect(cream.h).toBeGreaterThan(250);
    expect(cream.C).toBeLessThan(0.04);
  });

  it("writes dark ink on cyan fills, with WCAG AA contrast", () => {
    // Upstream puts white on its orange buttons; white on cyan would fail.
    expect(generated).toMatch(/\.split-panel-footer \.primary\{color:#06060f/);
    expect(generated).toMatch(/\.touch-multi-select\.active\{color:#06060f/);
    for (const fill of ["#dd7906", "#cc7011", "#b45500", "#f3a452"]) {
      expect(contrastRatio(rgb(INK), rgb(brandColors(fill)))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("only matches in the 3DnaKlik palette and never adds specificity", () => {
    expect(brandSelector('html[data-theme="dark"] .panel')).toBe('html[data-theme="dark"]:where([data-palette="3dnaklik"]) .panel');
    expect(brandSelector(":root")).toBe(':root:where([data-theme="dark"][data-palette="3dnaklik"])');
    expect(brandSelector(".inspector .label:hover")).toBe(':where(html[data-theme="dark"][data-palette="3dnaklik"]) .inspector .label:hover');
    expect(generated).not.toContain('html[data-theme="light"]');
    expect(generated).not.toContain(") [data-theme=");
  });

  it("sets the self-hosted brand fonts", () => {
    expect(generated).toContain('--font-ui:"Space Grotesk","Inter"');
    expect(generated).toContain("/assets/3dnaklik/fonts/space-grotesk-latin-ext-wght-normal.woff2");
    expect(generated).toContain("font-display:swap");
  });
});
