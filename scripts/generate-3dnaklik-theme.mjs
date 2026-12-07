#!/usr/bin/env node
/*
 * 3DnaKlik fork: builds apps/web/public/assets/theme/3dnaklik-theme.css, the
 * brand theme (deep navy surfaces, cyan accent, Space Grotesk / Inter), from
 * the style sheets layout.tsx imports.
 *
 * Modelled on generate-graphite-theme.mjs: every colour declaration of the app
 * sheets is repeated once, in the same order, under a selector that only
 * matches while <html> carries data-theme="dark" data-palette="3dnaklik" and
 * that has exactly the specificity of the original (the extra condition sits
 * inside :where()). layout.tsx links the file after the app's own CSS, so each
 * repeated declaration wins over its original and over nothing else: the
 * cascade is the dark theme's, only with the colours remapped.
 *
 * The colour mapping works in OKLCH:
 * - warm neutrals (upstream's brown and beige, hue ~30-118°, low chroma) land on
 *   the navy ladder: lightness follows anchors taken from the two palettes
 *   (upstream --background -> #0a0a14, --topbar -> #11111e, --tile -> #1a1a2e,
 *   --tile-hover -> #222240, cream text -> #e8e6f5), hue and chroma follow the
 *   brand tokens at that lightness;
 * - the orange accent (hue ~42-74°, chroma >= 0.085) becomes cyan (#00d4ff,
 *   hue 220°), its lightness lifted so the primary orange lands on #00d4ff and
 *   the fills on the deep cyan; colours between the two are blended by chroma,
 *   so orange-tinted dark grounds turn into cyan-tinted navy;
 * - everything else stays: reds, greens, blues, golden yellows, greys, and the
 *   orange of warnings and of the tool group keys (functional colour-coding);
 * - text on a cyan fill turns to dark ink (#06060f): white on cyan fails WCAG.
 *
 * It is written on every dev start, build and static export (predev,
 * prebuild, build-static-export.mjs) and not kept in Git, so it follows every
 * upstream change to the sheets. While the dev server runs:
 *   npm run theme:3dnaklik
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const BRAND_PALETTE = "3dnaklik";
const BRAND = `[data-theme="dark"][data-palette="${BRAND_PALETTE}"]`;
const DARK_PREFIX = 'html[data-theme="dark"]';
const LIGHT_PREFIX = 'html[data-theme="light"]';
const COLOR_PATTERN = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|rgba?\([^)]*\)/g;
const COLOR_PROPERTY = /^(?:--.+|color|background(?:-color|-image)?|border(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?(?:-color)?|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|filter|caret-color|accent-color|text-decoration(?:-color)?|column-rule(?:-color)?|stop-color|flood-color|lighting-color)$/;

/** The brand tokens (3dnaklik.si tailwind.config.ts / globals.css). */
export const BRAND_COLORS = {
  deepest: "#06060f",
  background: "#0a0a14",
  card: "#11111e",
  elevated: "#1a1a2e",
  hover: "#222240",
  text: "#e8e6f5",
  cyan: "#00d4ff",
  cyanDeep: "#00b0d8",
  violet: "#7c3aed",
  violetLight: "#a78bfa",
  orange: "#f97316",
};
/** Text on a cyan fill. */
export const INK = BRAND_COLORS.deepest;

/* ---------- colour maths: sRGB <-> OKLab / OKLCH ---------- */

function toLinear(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function fromLinear(value) {
  const v = value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055;
  return v * 255;
}

function oklab([r, g, b]) {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function linearFromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function oklch(rgb) {
  const [L, a, b] = oklab(rgb);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { L, C: Math.hypot(a, b), h };
}

function labFromLch({ L, C, h }) {
  const radians = (h * Math.PI) / 180;
  return [L, C * Math.cos(radians), C * Math.sin(radians)];
}

function inGamut(lab) {
  return linearFromOklab(lab).every((channel) => channel >= -0.0005 && channel <= 1.0005);
}

/** The colour in sRGB, its chroma reduced until it fits (hue and lightness kept). */
function rgbFromLch(lch) {
  let lab = labFromLch(lch);
  if (!inGamut(lab)) {
    let low = 0;
    let high = lch.C;
    for (let step = 0; step < 24; step += 1) {
      const mid = (low + high) / 2;
      if (inGamut(labFromLch({ ...lch, C: mid }))) low = mid;
      else high = mid;
    }
    lab = labFromLch({ ...lch, C: low });
  }
  return linearFromOklab(lab).map((channel) => Math.round(Math.min(255, Math.max(0, fromLinear(Math.min(1, Math.max(0, channel)))))));
}

function rgbFromHex(hex) {
  let digits = hex.replace("#", "");
  if (digits.length <= 4) digits = [...digits].map((digit) => digit + digit).join("");
  return [0, 2, 4].map((index) => parseInt(digits.slice(index, index + 2), 16));
}

function luminance(rgb) {
  const [r, g, b] = rgb.map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two sRGB colours. */
export function contrastRatio(first, second) {
  const [a, b] = [luminance(first), luminance(second)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

/** Piecewise-linear lookup in [x, y] anchors sorted by x. */
function lookup(anchors, x) {
  if (x <= anchors[0][0]) return anchors[0][1];
  for (let index = 1; index < anchors.length; index += 1) {
    const [x1, y1] = anchors[index];
    if (x <= x1) {
      const [x0, y0] = anchors[index - 1];
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return anchors[anchors.length - 1][1];
}

function ramp(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/* ---------- the mapping ---------- */

const lightness = (hex) => oklch(rgbFromHex(hex)).L;

/**
 * Upstream's dark-theme neutrals -> the brand ladder, by OKLCH lightness. The
 * steps in between are interpolated, so borders and muted text keep their place.
 */
const NEUTRAL_LIGHTNESS = [
  [0, 0],
  [lightness("#1f1912"), lightness(BRAND_COLORS.background)], // --background
  [lightness("#2b2116"), lightness(BRAND_COLORS.card)], // --topbar, --toolbar-bg
  [lightness("#33271b"), lightness(BRAND_COLORS.elevated)], // --tile
  [lightness("#413222"), lightness(BRAND_COLORS.hover)], // --tile-hover
  [lightness("#f0e7d9"), lightness(BRAND_COLORS.text)], // --toolbar-icon, cream text
  [1, 1],
];

/** Chroma and hue of the navy ladder at a lightness: those of the brand tokens, calmer in the mid greys. */
const BRAND_TOKENS_LCH = ["background", "card", "elevated", "hover", "text"].map((name) => oklch(rgbFromHex(BRAND_COLORS[name])));
const NEUTRAL_CHROMA = [
  [0, 0],
  ...BRAND_TOKENS_LCH.slice(0, 4).map(({ L, C }) => [L, C]),
  [0.45, 0.03],
  [0.65, 0.022],
  [BRAND_TOKENS_LCH[4].L, BRAND_TOKENS_LCH[4].C],
  [1, 0.006],
];
const NEUTRAL_HUE = [
  [0, BRAND_TOKENS_LCH[0].h],
  [0.3, BRAND_TOKENS_LCH[3].h],
  [BRAND_TOKENS_LCH[4].L, BRAND_TOKENS_LCH[4].h],
];

const CYAN_LCH = oklch(rgbFromHex(BRAND_COLORS.cyan));
/**
 * Orange lightness -> cyan lightness. --primary (#dd7906) lands on #00d4ff, the
 * dark theme's accent text (#f3a452) a little lighter, the fills (L 0.55-0.66)
 * on the deep cyan; dark orange-brown grounds stay dark.
 */
const ACCENT_LIGHTNESS = [
  [0, 0],
  [0.3, 0.27],
  [0.45, 0.46],
  [0.56, 0.66],
  [lightness("#dd7906"), CYAN_LCH.L],
  [lightness("#f3a452"), 0.855],
  [0.87, 0.9],
  [0.95, 0.95],
  [1, 1],
];

/** A colour that counts for the mapping at all: warm, and not a plain grey. */
function isWarm({ C, h }) {
  return C >= 0.006 && h >= 28 && h <= 118;
}

/** How much of a colour is accent (0) or neutral (1), by chroma. */
function neutralWeight(C) {
  return 1 - ramp(0.04, 0.085, C);
}

/**
 * Upstream's cream text in dark panels (#e7c896: split, edge history, surface
 * layers). By chroma it is half a golden yellow, so it would stay beige; it is a
 * text tint and goes fully neutral.
 */
const TEXT_TINTS = new Set(["231,200,150"]);

/** How far an accent's hue is the orange that becomes cyan (1), not red or golden yellow (0). */
function orangeWeight(h) {
  return ramp(36, 42, h) * (1 - ramp(74, 80, h));
}

function mixLab(first, second, amount) {
  return first.map((value, index) => value + (second[index] - value) * amount);
}

/**
 * The brand colour for an sRGB colour, or null when it stays as it is.
 * keepAccents leaves the chromatic part alone (warnings, tool group keys); the
 * warm neutrals still turn navy.
 */
export function brandRgb(rgb, { keepAccents = false } = {}) {
  const lch = oklch(rgb);
  if (!isWarm(lch)) return null;
  const toCyan = keepAccents ? 0 : orangeWeight(lch.h);
  const neutralShare = TEXT_TINTS.has(rgb.join(",")) ? 1 : neutralWeight(lch.C);
  if (neutralShare === 0 && toCyan === 0) return null;
  const neutral = labFromLch({
    L: lookup(NEUTRAL_LIGHTNESS, lch.L),
    C: lookup(NEUTRAL_CHROMA, lookup(NEUTRAL_LIGHTNESS, lch.L)),
    h: lookup(NEUTRAL_HUE, lookup(NEUTRAL_LIGHTNESS, lch.L)),
  });
  const original = oklab(rgb);
  // The cyan is pulled into sRGB before blending, so the blend stays a real colour.
  const cyan = oklab(rgbFromLch({ L: lookup(ACCENT_LIGHTNESS, lch.L), C: lch.C * 1.1, h: CYAN_LCH.h }));
  const accent = toCyan > 0 ? mixLab(original, cyan, toCyan) : original;
  const [L, a, b] = mixLab(neutral, accent, 1 - neutralShare);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return rgbFromLch({ L, C: Math.hypot(a, b), h });
}

function hex(value) {
  return value.toString(16).padStart(2, "0");
}

function parseColor(match) {
  if (match.startsWith("#")) {
    let digits = match.slice(1);
    if (digits.length <= 4) digits = [...digits].map((digit) => digit + digit).join("");
    const alpha = digits.length === 8 ? parseInt(digits.slice(6, 8), 16) / 255 : 1;
    return { rgb: [0, 2, 4].map((index) => parseInt(digits.slice(index, index + 2), 16)), alpha, alphaDigits: digits.slice(6, 8) };
  }
  const parts = match.slice(match.indexOf("(") + 1, -1).split(",").map((part) => part.trim());
  if (parts.length < 3 || parts.slice(0, 3).some((part) => !/^[0-9.]+$/.test(part))) return null;
  const alpha = parts.length === 4 ? (parts[3].endsWith("%") ? parseFloat(parts[3]) / 100 : Number(parts[3])) : 1;
  return { rgb: parts.slice(0, 3).map(Number), alpha, alphaText: parts[3] };
}

/** Every hex and rgb() colour of a value, mapped to the brand. */
export function brandColors(value, options = {}) {
  return value.replace(COLOR_PATTERN, (match) => {
    const color = parseColor(match);
    if (!color) return match;
    const mapped = brandRgb(color.rgb, options);
    if (!mapped) return match;
    if (match.startsWith("#")) return `#${mapped.map(hex).join("")}${color.alphaDigits}`;
    return color.alphaText !== undefined ? `rgba(${mapped.join(", ")}, ${color.alphaText})` : `rgb(${mapped.join(", ")})`;
  });
}

/** A solid orange that turns cyan, strong and light enough to carry text. */
function isAccentFillColor(color) {
  if (!color || color.alpha < 0.7) return false;
  const lch = oklch(color.rgb);
  return isWarm(lch) && lch.C >= 0.085 && orangeWeight(lch.h) >= 0.99 && lch.L >= 0.5;
}

/** A light text colour: white, cream or the like. */
function isLightText(value) {
  const trimmed = value.replace(/\s*!important\s*$/, "").trim();
  if (/^(white|#fff|#ffffff)$/i.test(trimmed)) return true;
  if (/^var\(--(foreground|nav-text|toolbar-icon)\)$/.test(trimmed)) return true;
  COLOR_PATTERN.lastIndex = 0;
  const match = trimmed.match(COLOR_PATTERN);
  if (!match || match.length !== 1 || match[0] !== trimmed) return false;
  const color = parseColor(match[0]);
  return Boolean(color) && oklch(color.rgb).L >= 0.75;
}

/** The tool group keys and the filament palette are colour-coding, not chrome: their hues stay. */
function keepsAccents(property, selectors) {
  return /^--(filament|group)-/.test(property) || selectors.some((selector) => /warn/i.test(selector));
}

/* ---------- parsing (as in generate-graphite-theme.mjs) ---------- */

function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Top-level blocks of a stylesheet: [prelude, body] pairs. */
function blocks(css) {
  const result = [];
  let index = 0;
  while (index < css.length) {
    const open = css.indexOf("{", index);
    if (open < 0) break;
    const prelude = stripComments(css.slice(index, open)).trim();
    let depth = 1;
    let cursor = open + 1;
    while (depth > 0 && cursor < css.length) {
      if (css.startsWith("/*", cursor)) {
        cursor = css.indexOf("*/", cursor) + 2;
        continue;
      }
      if (css[cursor] === "{") depth += 1;
      else if (css[cursor] === "}") depth -= 1;
      cursor += 1;
    }
    result.push([prelude, css.slice(open + 1, cursor - 1)]);
    index = cursor;
  }
  return result;
}

function splitSelectors(prelude) {
  const selectors = [];
  let depth = 0;
  let current = "";
  for (const character of prelude) {
    if (character === "(" || character === "[") depth += 1;
    if (character === ")" || character === "]") depth -= 1;
    if (character === "," && depth === 0) {
      selectors.push(current.trim());
      current = "";
    } else {
      current += character;
    }
  }
  if (current.trim()) selectors.push(current.trim());
  return selectors;
}

function declarations(body) {
  const result = [];
  let depth = 0;
  let current = "";
  for (const character of stripComments(body)) {
    if (character === "(") depth += 1;
    if (character === ")") depth -= 1;
    if (character === ";" && depth === 0) {
      result.push(current.trim());
      current = "";
    } else {
      current += character;
    }
  }
  if (current.trim()) result.push(current.trim());
  return result
    .filter((declaration) => declaration.includes(":"))
    .map((declaration) => {
      const colon = declaration.indexOf(":");
      return [declaration.slice(0, colon).trim(), declaration.slice(colon + 1).trim()];
    });
}

function oneLine(text) {
  return text.replace(/\s*\n\s*/g, " ");
}

/** The same selector, matching only in the 3DnaKlik palette, with unchanged specificity. */
export function brandSelector(selector) {
  if (selector.startsWith(DARK_PREFIX)) {
    return `${DARK_PREFIX}:where([data-palette="${BRAND_PALETTE}"])${selector.slice(DARK_PREFIX.length)}`;
  }
  const root = /^(:root|html)(?=$|[\s.#[:>+~])/.exec(selector);
  if (root) return `${root[1]}:where(${BRAND})${selector.slice(root[1].length)}`;
  return `:where(html${BRAND}) ${selector}`;
}

const NESTED_AT_RULE = /^@(?:media|supports|container|layer)\b/;

/** Custom properties that hold the orange accent, through var() chains too (--accent: var(--primary)). */
function accentVariables(css) {
  const definitions = [];
  const collect = (text) => {
    for (const [prelude, body] of blocks(text)) {
      if (NESTED_AT_RULE.test(prelude)) collect(body);
      if (prelude.startsWith("@") || prelude.startsWith(LIGHT_PREFIX)) continue;
      for (const [property, value] of declarations(body)) {
        if (property.startsWith("--") && !/^--(filament|group)-/.test(property)) definitions.push([property, value]);
      }
    }
  };
  collect(css);
  const accents = new Set();
  let grew = true;
  while (grew) {
    grew = false;
    for (const [property, value] of definitions) {
      if (accents.has(property)) continue;
      const reference = /^var\((--[\w-]+)\)$/.exec(value);
      COLOR_PATTERN.lastIndex = 0;
      const literal = value.match(COLOR_PATTERN);
      const solid = literal && literal.length === 1 && literal[0] === value && isAccentFillColor(parseColor(value));
      if (solid || (reference && accents.has(reference[1]))) {
        accents.add(property);
        grew = true;
      }
    }
  }
  return accents;
}

/** Whether a background value is a solid accent fill: only accent colours, opaque enough, nothing see-through. */
function isAccentFill(value, accents) {
  if (/transparent|color-mix|url\(/.test(value)) return false;
  const references = [...value.matchAll(/var\((--[\w-]+)\)/g)].map((match) => match[1]);
  COLOR_PATTERN.lastIndex = 0;
  const literals = value.match(COLOR_PATTERN) ?? [];
  if (!references.length && !literals.length) return false;
  return references.every((name) => accents.has(name)) && literals.every((literal) => isAccentFillColor(parseColor(literal)));
}

function transform(css, accents) {
  const out = [];
  for (const [prelude, body] of blocks(css)) {
    if (NESTED_AT_RULE.test(prelude)) {
      const inner = transform(body, accents);
      if (inner.length) out.push(`${oneLine(prelude)}{${inner.join("")}}`);
      continue;
    }
    if (prelude.startsWith("@")) continue;
    const selectors = splitSelectors(prelude).filter((selector) => !selector.startsWith(LIGHT_PREFIX) && !selector.includes('[data-palette="graphite"]'));
    if (!selectors.length) continue;
    const all = declarations(body);
    const kept = all.filter(([property, value]) => {
      COLOR_PATTERN.lastIndex = 0;
      return COLOR_PROPERTY.test(property) || COLOR_PATTERN.test(value);
    });
    if (!kept.length) continue;
    const fill = all.some(([property, value]) => /^background(-color)?$/.test(property) && isAccentFill(value, accents));
    const mapped = kept.map(([property, value]) => {
      if (fill && property === "color" && isLightText(value)) {
        return [property, `${INK}${/!important\s*$/.test(value) ? " !important" : ""}`];
      }
      return [property, brandColors(value, { keepAccents: keepsAccents(property, selectors) })];
    });
    // Text on a cyan fill is ink even where the rule left the colour to an earlier one (white on orange).
    if (fill && !all.some(([property]) => property === "color")) mapped.push(["color", INK]);
    out.push(
      `${selectors.map((selector) => brandSelector(oneLine(selector))).join(",")}{`
      + mapped.map(([property, value]) => `${property}:${oneLine(value)}`).join(";")
      + "}",
    );
  }
  return out;
}

/* ---------- fonts ---------- */

const FONT_DIR = "/assets/3dnaklik/fonts";
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";
/** Self-hosted from @fontsource-variable (OFL-1.1, licences next to the files); latin-ext carries č, š, ž. */
export const FONT_FACES = [
  ["Space Grotesk", "300 700", "space-grotesk-latin-ext-wght-normal.woff2", LATIN_EXT],
  ["Space Grotesk", "300 700", "space-grotesk-latin-wght-normal.woff2", LATIN],
  ["Inter", "100 900", "inter-latin-ext-wght-normal.woff2", LATIN_EXT],
  ["Inter", "100 900", "inter-latin-wght-normal.woff2", LATIN],
].map(([family, weight, file, range]) => `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(${FONT_DIR}/${file}) format("woff2");unicode-range:${range}}`);
export const FONT_UI = '"Space Grotesk","Inter","Avenir Next",Avenir,"Helvetica Neue",Arial,sans-serif';

/*
 * Deliberate additions after the repeated rules: the brand font, and the few
 * things the sheets leave to the browser (text selection, scrollbars, focus).
 */
const ROOT = `:root:where(${BRAND})`;
const SCOPE = `:where(html${BRAND})`;
/** Above every repeated rule, upstream's own dark overrides included (html[data-theme] + the rule). */
const STRONG = `html${BRAND}`;
const EXTRAS = [
  `${ROOT}{--font-ui:${FONT_UI};color-scheme:dark;scrollbar-color:#34345a ${BRAND_COLORS.background}}`,
  `${SCOPE} ::selection{background:rgba(0, 212, 255, 0.32);color:${BRAND_COLORS.text}}`,
  // The version and offline notices keep their light card in upstream's dark theme; here they sit on the navy.
  `${SCOPE} .new-version-notice{color:${BRAND_COLORS.text};background:${BRAND_COLORS.elevated};border-color:#34345a;box-shadow:0 10px 30px rgba(0, 0, 0, 0.5)}`,
  `${SCOPE} .new-version-notice-actions .secondary{color:${BRAND_COLORS.text};background:${BRAND_COLORS.hover};border-color:#3a3a60}`,
  // The export window's second button keeps a cream fill in upstream's dark theme. Framed by 3dnaklik.si it is
  // "Send to 3DnaKlik", the step into the quote: brand violet, so it stands beside the cyan download button.
  `${SCOPE} .export-dialog-footer .export-shared-button{color:${BRAND_COLORS.text};background:${BRAND_COLORS.hover};border-color:#3a3a60}`,
  `${SCOPE} .export-dialog-footer .export-shared-button:hover:not(:disabled){color:${BRAND_COLORS.text};background:#2a2a4e;border-color:#4a4a78}`,
  `${SCOPE} .export-dialog-footer .export-host-button{color:#fff;background:#7c3aed;border-color:#8b5cf6;box-shadow:0 5px 14px rgba(124, 58, 237, 0.35)}`,
  `${SCOPE} .export-dialog-footer .export-host-button:hover:not(:disabled){color:#fff;background:#6d28d9;border-color:#a78bfa}`,
  // Contrast repairs: cyan is lighter than upstream's orange. As text on the few light tags it fell under 4.5:1
  // (measuring tool's axis hint, the design-file tile icon), and the search's group names were fainter than upstream's.
  `${SCOPE} .tape-label-axes{color:#006f8a}`,
  `${SCOPE} .open-lyl-project-icon{color:#006f8a}`,
  `${SCOPE} .command-palette-group{color:#9090a8}`,
  // "Delete history" stays a white tile in upstream's dark theme too; on the navy panel it is a dark red one.
  `${SCOPE} .history-view-actions .delete-history{color:#ff8a7a;background:#2a1a22;border-color:#6b3540}`,
  `${SCOPE} .history-view-actions .delete-history:hover:not(:disabled){background:#3a2029}`,
  // Sketch colours picked in the settings reach the page as variables that upstream reads in its light theme only.
  // This is the one theme, so they apply here; without a choice the navy sketch plate of the repeated rules stays.
  `${STRONG} .sketch-workspace-stage{background:var(--sketch-bg, ${BRAND_COLORS.background})}`,
  `${STRONG} .sketch-plate-background{fill:var(--sketch-plate, #1c1c33)}`,
  `${STRONG} .sketch-grid .minor{stroke:var(--sketch-grid-minor, rgba(77, 164, 189, 0.34))}`,
  `${STRONG} .sketch-grid .major{stroke:var(--sketch-grid-major, rgba(40, 194, 232, 0.58))}`,
  `${STRONG} .sketch-grid .axis{stroke:var(--sketch-grid-axis, #39d7ff)}`,
  // Space Grotesk runs wider than upstream's font: in the Section view panel "Workplane here" and "Sketch from cut"
  // no longer fitted one row, the panel grew by a row and its title slid under the status message.
  `${SCOPE} .camera-controls .section-tool-popover .section-action-btn{padding:0 6px}`,
  // The snap grid row sits on the 3D view in light text. On the navy view that reads; on a light window background
  // picked in the settings it would vanish, so it carries a navy chip of its own (a shadow: no layout change).
  `${SCOPE} .snap-row{background:rgba(10, 10, 20, 0.78);box-shadow:0 0 0 6px rgba(10, 10, 20, 0.78);border-radius:4px}`,
  // A dimmed cyan button under dark ink reads 1.9:1: a waiting primary button gets a look of its own, not opacity.
  `${STRONG} .edge-modifier-footer .primary:disabled{opacity:1;color:#8fc3d2;background:#16394a;border-color:#24566a}`,
  `${STRONG} .export-dialog-footer .export-primary-button:disabled{opacity:1;color:#8fc3d2;background:#16394a;border-color:#24566a;box-shadow:none}`,
];

export function brandThemeCss(sourceCss) {
  return [
    "/*",
    " * Generated by scripts/generate-3dnaklik-theme.mjs from the sheets layout.tsx",
    " * imports, on every dev start, build and export - do not edit by hand; it is",
    " * not kept in Git.",
    " */",
    ...FONT_FACES,
    transform(sourceCss, accentVariables(sourceCss)).join("\n"),
    ...EXTRAS,
    "",
  ].join("\n");
}

/** The style sheets the app loads, in the order layout.tsx imports them (read from layout.tsx, so new ones join). */
export function brandSources(root) {
  const layout = readFileSync(path.join(root, "apps/web/src/app/layout.tsx"), "utf8");
  const sheets = [...layout.matchAll(/^import\s+["']\.\/([\w.-]+\.css)["'];?\s*$/gm)].map((match) => `apps/web/src/app/${match[1]}`);
  if (!sheets.includes("apps/web/src/app/globals.css")) throw new Error("layout.tsx no longer imports globals.css; update generate-3dnaklik-theme.mjs");
  return sheets;
}

export const BRAND_TARGET = "apps/web/public/assets/theme/3dnaklik-theme.css";

export function readBrandSources(root) {
  return brandSources(root).map((source) => readFileSync(path.join(root, source), "utf8")).join("\n");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const css = brandThemeCss(readBrandSources(root));
  mkdirSync(path.dirname(path.join(root, BRAND_TARGET)), { recursive: true });
  writeFileSync(path.join(root, BRAND_TARGET), css);
  console.log(`Wrote ${BRAND_TARGET}`);
}
