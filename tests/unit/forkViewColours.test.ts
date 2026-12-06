import { describe, expect, it } from "vitest";
import { brandText } from "@/lib/brandName";
import { DEFAULT_WORKPLANE_BACKGROUND, DEFAULT_WORKPLANE_SURFACE_COLOR, workplaneThemePalette } from "@/lib/workplaneGrid";

/*
 * 3DnaKlik fork: upstream applies the window background, the workplane colour and "Classic look" in its light theme
 * only. This installation has one theme, so they apply in it; untouched, the view is the brand's navy.
 */
describe("3DnaKlik fork: view colours in the one theme", () => {
  const view = (background: string, surface: string) => workplaneThemePalette("dark", background, undefined, "3dnaklik", surface);

  it("shows the brand's navy view while nothing was chosen", () => {
    const palette = view(DEFAULT_WORKPLANE_BACKGROUND, DEFAULT_WORKPLANE_SURFACE_COLOR);
    expect(palette.sceneBackground).toBe("#07070f");
    expect(palette.surface).toEqual({ color: "#181830", opacity: 0.92 });
    expect(view(DEFAULT_WORKPLANE_BACKGROUND.toUpperCase(), DEFAULT_WORKPLANE_SURFACE_COLOR.toUpperCase())).toEqual(palette);
  });

  it("applies a window background and a workplane colour picked in the settings", () => {
    const palette = view("#00ff00", "#ad6cad");
    expect(palette.sceneBackground).toBe("#00ff00");
    expect(palette.surface).toEqual({ color: "#ad6cad", opacity: 0.68 });
  });

  it("applies each of the two on its own", () => {
    expect(view("#ffffff", DEFAULT_WORKPLANE_SURFACE_COLOR).surface.color).toBe("#181830");
    expect(view(DEFAULT_WORKPLANE_BACKGROUND, "#ffffff").sceneBackground).toBe("#07070f");
  });

  it("leaves upstream's own dark themes as they are: they ignore both colours", () => {
    expect(workplaneThemePalette("dark", "#00ff00", undefined, "default", "#ad6cad").sceneBackground).toBe("#141210");
    expect(workplaneThemePalette("dark", "#00ff00", undefined, "graphite", "#ad6cad").sceneBackground).toBe("#1e1e1e");
  });

  it("drops the \"(light theme)\" bracket from the six colour labels, in every script", () => {
    expect(brandText("en", "workspace.backgroundColor", "Window background (light theme)")).toBe("Window background");
    expect(brandText("sl", "workspace.surfaceColor", "Delovna ravnina pod mrežo (svetla tema)")).toBe("Delovna ravnina pod mrežo");
    expect(brandText("ja", "workspace.backgroundColor", "ウィンドウの背景（ライトテーマ）")).toBe("ウィンドウの背景");
    expect(brandText("de", "workspace.sketchGridMajorColor", "Skizze: Farbe der dunkleren Linien (helles Thema)")).toBe("Skizze: Farbe der dunkleren Linien");
  });

  it("keeps brackets in every other label", () => {
    expect(brandText("en", "workspace.classicLook", "Classic look (test)")).toBe("Classic look (test)");
  });
});
