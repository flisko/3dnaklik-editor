import { describe, expect, it, vi } from "vitest";
import {
  APP_THEME_STORAGE_KEY,
  applyAppTheme,
  appThemePalette,
  BRAND_STYLESHEET_HREF,
  BRAND_STYLESHEET_ID,
  GRAPHITE_STYLESHEET_HREF,
  SILVER_STYLESHEET_HREF,
  normalizeAppThemePreference,
  readStoredAppTheme,
  resolveAppTheme,
  storeAppTheme,
} from "@/lib/appTheme";

describe("application theme preference", () => {
  it("normalizes stored values, and every one of them resolves to the dark 3DnaKlik theme", () => {
    expect(normalizeAppThemePreference("light")).toBe("light");
    expect(normalizeAppThemePreference("dark")).toBe("dark");
    expect(normalizeAppThemePreference("unexpected")).toBe("system");
    expect(resolveAppTheme("system", true)).toBe("dark");
    expect(resolveAppTheme("system", false)).toBe("dark");
    expect(resolveAppTheme("light", true)).toBe("dark");
    expect(resolveAppTheme("graphite", false)).toBe("dark");
  });

  it("persists the selected preference and safely falls back for invalid storage", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };

    storeAppTheme(storage, "dark");
    expect(values.get(APP_THEME_STORAGE_KEY)).toBe("dark");
    expect(readStoredAppTheme(storage)).toBe("dark");
    values.set(APP_THEME_STORAGE_KEY, "neon");
    expect(readStoredAppTheme(storage)).toBe("system");
  });

  it("shows the 3DnaKlik palette whatever preference is on record", () => {
    expect(normalizeAppThemePreference("graphite")).toBe("graphite");
    for (const preference of ["system", "light", "silver", "dark", "graphite"] as const) {
      expect(appThemePalette(preference)).toBe("3dnaklik");
    }
  });

  it("links the 3DnaKlik stylesheet once, unless layout.tsx linked it already", () => {
    const appended: Array<{ id: string; rel: string; href: string }> = [];
    const root = { dataset: {} as Record<string, string>, style: {} as Record<string, string> };
    const fakeDocument = {
      documentElement: root,
      head: { appendChild: (node: { id: string; rel: string; href: string }) => appended.push(node) },
      createElement: () => ({ id: "", rel: "", href: "" }),
      getElementById: (id: string) => appended.find((node) => node.id === id) ?? null,
    };
    vi.stubGlobal("document", fakeDocument);
    try {
      applyAppTheme("light", false);
      applyAppTheme("graphite", true);
      applyAppTheme("system", false);
      expect(appended).toEqual([{ id: BRAND_STYLESHEET_ID, rel: "stylesheet", href: BRAND_STYLESHEET_HREF }]);
      expect(root.dataset).toMatchObject({ theme: "dark", palette: "3dnaklik" });
      expect(root.style.colorScheme).toBe("dark");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("links the graphite stylesheet from the site root, versioned with the app", async () => {
    // Relative, it resolved against the current URL and missed on any page not
    // at the root; unversioned, a cached copy from an older release could stay.
    expect(GRAPHITE_STYLESHEET_HREF.startsWith("/assets/theme/graphite-theme.css")).toBe(true);
    expect(SILVER_STYLESHEET_HREF.startsWith("/assets/theme/silver-theme.css")).toBe(true);
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_APP_VERSION", "1.18.5");
    try {
      const theme = await import("@/lib/appTheme");
      expect(theme.GRAPHITE_STYLESHEET_HREF).toBe("/assets/theme/graphite-theme.css?v=1.18.5");
      expect(theme.BRAND_STYLESHEET_HREF).toBe("/assets/theme/3dnaklik-theme.css?v=1.18.5");
      expect(theme.SILVER_STYLESHEET_HREF).toBe("/assets/theme/silver-theme.css?v=1.18.5");
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
