export const APP_THEME_STORAGE_KEY = "layerling.theme";

export const APP_THEME_OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "silver", label: "Silver" },
  { value: "dark", label: "Dark" },
  { value: "graphite", label: "Graphite" },
] as const;

export type AppThemePreference = (typeof APP_THEME_OPTIONS)[number]["value"];
/**
 * Graphite is the dark theme with neutral grey surfaces instead of the warm
 * brown ones; Silver is the matching neutral light theme. Both resolve to
 * "dark" or "light", so everything that only asks light or dark keeps working;
 * the palette on top only swaps colours.
 */
export type ResolvedAppTheme = "light" | "dark";
export type AppThemePalette = "default" | "graphite" | "silver" | "3dnaklik";

/**
 * 3DnaKlik fork: the brand palette (deep navy, cyan accent) is the one and only
 * theme, and it is dark. Every preference a browser may have on record, or a
 * settings file may bring (system, light, dark, graphite), shows it, so an old
 * choice breaks nothing. Its colours live in a stylesheet generated from the
 * app's sheets (scripts/generate-3dnaklik-theme.mjs) that layout.tsx links in
 * <head>, with data-theme and data-palette already on <html>, so the first
 * paint is in the brand colours.
 */
export const BRAND_PALETTE = "3dnaklik" satisfies AppThemePalette;

export function appThemePalette(_preference: AppThemePreference): AppThemePalette {
  return BRAND_PALETTE;
}

export function normalizeAppThemePreference(value: unknown): AppThemePreference {
  return value === "light" || value === "silver" || value === "dark" || value === "graphite" || value === "system" ? value : "system";
}

export function resolveAppTheme(_preference: AppThemePreference, _prefersDark: boolean): ResolvedAppTheme {
  return "dark";
}

export function readStoredAppTheme(storage: Pick<Storage, "getItem"> | null | undefined): AppThemePreference {
  if (!storage) return "system";
  try {
    return normalizeAppThemePreference(storage.getItem(APP_THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

/** Whether this browser has a theme on record, even "system": someone chose it, or it has been applied before. */
export function hasStoredAppTheme(storage: Pick<Storage, "getItem"> | null | undefined): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(APP_THEME_STORAGE_KEY) !== null;
  } catch {
    return true;
  }
}

export function storeAppTheme(
  storage: Pick<Storage, "setItem"> | null | undefined,
  preference: AppThemePreference,
) {
  if (!storage) return;
  try {
    storage.setItem(APP_THEME_STORAGE_KEY, preference);
  } catch {
    // The selected theme still applies for this session when storage is unavailable.
  }
}

export function applyAppTheme(preference: AppThemePreference, prefersDark?: boolean) {
  if (typeof document === "undefined") return;
  const resolved = resolveAppTheme(preference, prefersDark ?? true);
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.palette = appThemePalette(preference);
  document.documentElement.style.colorScheme = resolved;
  // layout.tsx links it already; this only covers a page where that link went missing.
  ensureStylesheet(BRAND_STYLESHEET_ID, BRAND_STYLESHEET_HREF);
}

export const GRAPHITE_STYLESHEET_ID = "layerling-graphite-theme";
export const SILVER_STYLESHEET_ID = "layerling-silver-theme";
// Root-relative like every other asset: a relative path resolved against the
// current URL and missed on any page not at the root (the 404 page, say). The
// version query keeps a cached stylesheet from an older release out, since
// the file is regenerated from globals.css under the same name every build.
const appVersion = process.env.NEXT_PUBLIC_APP_VERSION;
export const GRAPHITE_STYLESHEET_HREF = `/assets/theme/graphite-theme.css${appVersion ? `?v=${appVersion}` : ""}`;
export const BRAND_STYLESHEET_ID = "layerling-3dnaklik-theme";
export const BRAND_STYLESHEET_HREF = `/assets/theme/3dnaklik-theme.css${appVersion ? `?v=${appVersion}` : ""}`;
export const SILVER_STYLESHEET_HREF = `/assets/theme/silver-theme.css${appVersion ? `?v=${appVersion}` : ""}`;

/**
 * A palette's colours live in a generated stylesheet. It goes last in <head> so
 * it follows globals.css; its rules only match while its data-palette is set.
 */
function ensureStylesheet(id: string, href: string) {
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

function browserLocalStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

const themeListeners = new Set<() => void>();
let currentThemePreference: AppThemePreference =
  readStoredAppTheme(browserLocalStorage());

if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const handleMediaChange = () => {
    if (currentThemePreference === "system") {
      applyAppTheme("system", media.matches);
      themeListeners.forEach((listener) => listener());
    }
  };
  if (typeof media.addEventListener === "function") {
    media.addEventListener("change", handleMediaChange);
  } else if (typeof (media as unknown as { addListener?: (cb: () => void) => void }).addListener === "function") {
    (media as unknown as { addListener: (cb: () => void) => void }).addListener(handleMediaChange);
  }
}

export function subscribeToAppTheme(listener: () => void) {
  themeListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== APP_THEME_STORAGE_KEY && event.key !== null) return;
    currentThemePreference = readStoredAppTheme(browserLocalStorage());
    applyAppTheme(currentThemePreference);
    listener();
  };
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    themeListeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

export function getAppThemePreference(): AppThemePreference {
  return currentThemePreference;
}

export function setAppTheme(preference: AppThemePreference, persist = true) {
  currentThemePreference = preference;
  if (persist && typeof window !== "undefined") {
    storeAppTheme(browserLocalStorage(), preference);
  }
  applyAppTheme(preference);
  themeListeners.forEach((listener) => listener());
}

