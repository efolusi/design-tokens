// Build the platform exports from tokens.json.
//   tokens/web/tokens.css             CSS custom properties, same names as Meridian
//   tokens/web/tokens.js              ES module of resolved values per mode
//   tokens/native/GlamorTokens.swift  values only, no SwiftUI import
//   tokens/email/email-tokens.json    resolved hex per email role, light and dark, for the email layout
//   docs/tokens.md                    every token: its names, values and use
//   docs/palette-{light,dark}.svg     every colour token, drawn on the page ground of that mode
// Usage: node scripts/build.mjs [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const EXT = "com.efolusi.meridian";

export function load(path = join(ROOT, "tokens.json")) {
  const doc = JSON.parse(readFileSync(path, "utf8"));
  const ext = doc.$extensions?.[EXT] ?? {};
  const modeDefs = ext.modes ?? {};
  const base = ext.base ?? {};
  const tokens = [];
  const walk = (node, path) => {
    for (const [key, val] of Object.entries(node)) {
      if (key.startsWith("$")) continue;
      if ("$value" in val) {
        tokens.push({
          path: [...path, key],
          type: val.$type,
          value: val.$value,
          modes: val.$extensions?.[EXT]?.modes ?? {},
          description: val.$description,
          // A token marked web-only is in the CSS and the JS, and not in Swift.
          webOnly: val.$extensions?.[EXT]?.["web-only"] === true,
        });
      } else walk(val, [...path, key]);
    }
  };
  walk(doc, []);
  const missing = descriptionProblems(tokens);
  if (missing.length) throw new Error(`role tokens without a usable $description:\n  ${missing.join("\n  ")}`);
  return { base, modeDefs, tokens };
}

// A colour role is a surface, a text colour, a border, an accent or a status. Each says when to use it.
// The text sizes (text.md and the like) are lengths, not roles.
export const ROLE_GROUPS = ["surface", "text", "border", "accent", "status"];

// One message per role token whose $description is missing, blank or a stub of fewer than four words.
export function descriptionProblems(tokens) {
  const out = [];
  for (const t of tokens) {
    if (!ROLE_GROUPS.includes(t.path[0]) || t.type !== "color") continue;
    const name = t.path.join(".");
    const text = String(t.description ?? "").trim();
    if (!text) out.push(`${name}: no $description`);
    else if (text.split(/\s+/).length < 4) out.push(`${name}: $description is not a sentence about when to use it: ${text}`);
  }
  return out;
}

// "text.primary" -> "text-primary"; "accent._" -> "accent"
export const cssName = (path) => (path.at(-1) === "_" ? path.slice(0, -1) : path).join("-");

// "control.h-sm" -> "controlHSm"; "sand.25" -> "sand25"; "accent._" -> "accent"
export function swiftName(path) {
  const parts = cssName(path).split("-");
  return parts.map((p, i) => (i === 0 ? p : p[0].toUpperCase() + p.slice(1))).join("");
}

const ALIAS = /\{([\w.-]+)\}/g;

// `mode` is one mode or a fallback list such as ["increased-dark", "dark"]; the first one the token has wins.
export const valueIn = (t, mode) => {
  const m = [mode ?? []].flat().find((x) => x in t.modes);
  return m ? t.modes[m] : t.value;
};

// Replace every {group.leaf} with the target's value in the same mode.
export function resolver(tokens) {
  const byKey = new Map(tokens.map((t) => [t.path.join("."), t]));
  const resolve = (value, mode, seen = []) =>
    String(value).replace(ALIAS, (_, key) => {
      const t = byKey.get(key);
      if (!t) throw new Error(`alias {${key}} does not name a token`);
      if (seen.includes(key)) throw new Error(`alias loop: ${[...seen, key].join(" -> ")}`);
      return resolve(valueIn(t, mode), mode, [...seen, key]);
    }).replace(RELATIVE, (_, a, l, k, turn) => relativeOklch(a, l, Number(k), turn))
      .replace(/^.*oklch\(from.*$/s, (left) => { throw new Error(`relative colour not resolved (the accent must be six-digit hex): ${left}`); });
  return resolve;
}

// The relative colour form the web output writes for the accent family. The JS, Swift and email outputs cannot use it,
// so the resolver turns it into the hex a browser draws.
// oklch(from A L calc(c * K) calc(h + N)): the accent's hue turned by N degrees, its chroma scaled by K, at a lightness L that is
// fixed (0.937) or the accent's own moved by a step (calc(l + 0.061)). The turn may add or take clamp(0, h - X, M) terms, so it
// depends on the accent's own hue: calc(h + 18 - clamp(0, h - 99, 18) + clamp(0, h - 148, 18)) shrinks to 0 near the success hue.
const CLAMP = String.raw`[+-] clamp\(0, h - \d*\.?\d+, \d*\.?\d+\)`;
const RELATIVE = new RegExp(String.raw`oklch\(from (#[0-9A-Fa-f]{6}) (\d*\.?\d+|calc\(l [+-] \d*\.?\d+\)) calc\(c \* (\d*\.?\d+)\) calc\(h ([+-] \d*\.?\d+(?: ${CLAMP})*)\)\)`, "g");

// The turn of a hue term such as "+ 18 - clamp(0, h - 99, 18)" for an accent of hue h, in degrees. A number is a fixed turn.
export function hueTurn(turn, h) {
  if (typeof turn === "number") return turn;
  const terms = String(turn).match(/[+-] (?:clamp\(0, h - \d*\.?\d+, \d*\.?\d+\)|\d*\.?\d+)/g) ?? [];
  if (!terms.length || terms.join(" ") !== String(turn).trim()) throw new Error(`bad hue turn: ${turn}`);
  return terms.reduce((sum, t) => {
    const sign = t[0] === "-" ? -1 : 1;
    const c = t.match(/clamp\(0, h - (\d*\.?\d+), (\d*\.?\d+)\)/);
    return sum + sign * (c ? Math.max(0, Math.min(h - Number(c[1]), Number(c[2]))) : Number(t.slice(2)));
  }, 0);
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

// [r, g, b] 0-255 -> [L, C, H] in OKLCH (H in degrees, NaN when there is no chroma).
export function oklch([r, g, b]) {
  const [R, G, B] = [r, g, b].map((c) => toLinear(c / 255));
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(a, bb);
  return [L, C, C < 1e-4 ? NaN : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360];
}

function fromOklch([L, C, H]) {
  const h = ((H || 0) * Math.PI) / 180;
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.round(Math.min(1, Math.max(0, toGamma(c))) * 255));
}

// CSS relative colour oklch(from a l calc(c * k) calc(h + n)), as hex. `l` is a number, or "calc(l + 0.061)" for the accent's
// own lightness moved by a step. `n` is a turn in degrees, or a hue term such as "+ 18 - clamp(0, h - 99, 18)" (hueTurn).
// Out-of-gamut channels are clipped.
export function relativeOklch(a, l, k, n) {
  const [L, C, H] = oklch(parseColor(a));
  const step = String(l).match(/^calc\(l ([+-]) (\d*\.?\d+)\)$/);
  const light = step ? L + Number(step[1] + step[2]) : Number(l);
  const rgb = fromOklch([light, C * k, ((H || 0) + hueTurn(n, H || 0) + 360) % 360]);
  return `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

const cssValue = (v) => String(v).replace(ALIAS, (_, key) => `var(--${cssName(key.split("."))})`);

// Evaluate a resolved CSS math value such as "max(0.92, calc(1 - 0.33 * 0.18))" or "calc(12px + 16px * 0.33)".
// Arithmetic only: numbers (px allowed), + - * /, parentheses, commas, calc, min and max. Anything else throws.
// The result is rounded to four decimals, the precision of the Swift and JS outputs.
export function evaluate(expr) {
  const src = String(expr).trim();
  const tokens = src.match(/\d*\.?\d+(?:px)?|calc|min|max|[-+*/(),]|\S/g) ?? [];
  let i = 0;
  const peek = () => tokens[i];
  const take = (want) => {
    const t = tokens[i++];
    if (want !== undefined && t !== want) throw new Error(`bad expression ${src}: expected ${want}, got ${t ?? "end"}`);
    return t;
  };
  const args = () => {
    take("(");
    const list = [sum()];
    while (peek() === ",") { take(","); list.push(sum()); }
    take(")");
    return list;
  };
  const atom = () => {
    const t = peek();
    if (t === "-") { take(); return -atom(); }
    if (t === "(") { take(); const v = sum(); take(")"); return v; }
    if (t === "calc") { take(); const [v, ...rest] = args(); if (rest.length) throw new Error(`bad expression ${src}`); return v; }
    if (t === "min" || t === "max") { take(); return Math[t](...args()); }
    if (t !== undefined && /^\d*\.?\d+(px)?$/.test(t)) { take(); return parseFloat(t); }
    throw new Error(`bad expression ${src}: unexpected ${t ?? "end"}`);
  };
  const product = () => {
    let v = atom();
    while (peek() === "*" || peek() === "/") v = take() === "*" ? v * atom() : v / atom();
    return v;
  };
  function sum() {
    let v = product();
    while (peek() === "+" || peek() === "-") v = take() === "+" ? v + product() : v - product();
    return v;
  }
  const v = sum();
  if (i !== tokens.length || !Number.isFinite(v)) throw new Error(`bad expression ${src}`);
  return Math.round(v * 10000) / 10000;
}

const isMath = (v) => /^(calc|min|max)\(/.test(String(v).trim());
// A plain number or length, or a math expression evaluated.
const numeric = (v) => (isMath(v) ? evaluate(v) : Number(String(v).replace(/px$/, "")));

// Meridian's file split: tokens/{colors,typography,spacing,effects}.css.
const FILE_OF = {
  typography: ["font", "leading", "tracking", "weight"],
  spacing: ["breakpoint", "container", "control", "icon", "radius", "sidebar", "space", "table", "tap"],
  effects: ["dur", "ease", "glass", "guard", "hold", "material", "motion", "opacity", "shadow", "shift", "z"],
};
export function cssFile(t) {
  if (t.path[0] === "text") return t.type === "color" ? "colors" : "typography";
  if (t.path[0] === "avatar") return t.type === "color" ? "colors" : "spacing";
  for (const [file, groups] of Object.entries(FILE_OF)) if (groups.includes(t.path[0])) return file;
  return "colors";
}
const part = (file) => (src) =>
  buildCss({ ...src, all: src.tokens, tokens: src.tokens.filter((t) => cssFile(t) === file) }, { extras: file === "colors" });

// True when the token, or any token its value names, has its own value in `mode`.
// Such an alias is declared again in that mode's block, so a nested theme subtree resolves it there.
export function changesIn(all) {
  const byKey = new Map(all.map((t) => [t.path.join("."), t]));
  const memo = new Map();
  const changes = (t, mode) => {
    const key = `${t.path.join(".")}@${mode}`;
    if (memo.has(key)) return memo.get(key);
    memo.set(key, false);
    const names = [...String(t.value).matchAll(ALIAS)].map((m) => byKey.get(m[1])).filter(Boolean);
    const out = mode in t.modes || names.some((n) => changes(n, mode));
    memo.set(key, out);
    return out;
  };
  return changes;
}

// Mode blocks come from root $extensions: each block is a selector, optionally inside @media.
// `declarations` (color-scheme) and `rules` (::selection) are not tokens; only files with colors get them.
// A token whose value is a relative colour (oklch(from ...)) is written twice in its block: the resolved hex, and the relative form
// again inside @supports. A browser without relative colour keeps a custom property as written, and every var() of it would fail.
export const RELATIVE_SUPPORTS = "@supports (color: oklch(from red l c h))";

export function buildCss({ base, modeDefs, tokens, all = tokens }, { extras = true } = {}) {
  const changes = changesIn(all);
  const resolve = resolver(all);
  const isRelative = (v) => String(v).startsWith("oklch(from ");
  const lines = (list, pick, decls, mode) => [
    ...(extras ? Object.entries(decls ?? {}).map(([k, v]) => `${k}: ${v};`) : []),
    ...list.map((t) => `--${cssName(t.path)}: ${isRelative(pick(t)) ? resolve(pick(t), FALLBACK[mode] ?? mode) : cssValue(pick(t))};`),
  ];
  const relLines = (list, pick) => list.filter((t) => isRelative(pick(t))).map((t) => `--${cssName(t.path)}: ${cssValue(pick(t))};`);
  const rule = (selector, body, pad) =>
    `${pad}${selector} {\n${body.map((l) => `${pad}  ${l}`).join("\n")}\n${pad}}\n`;
  const supports = (selector, body, pad) =>
    body.length ? `\n${pad}${RELATIVE_SUPPORTS} {\n${rule(selector, body, pad + "  ")}${pad}}\n` : "";
  let out = "/* Generated from tokens.json by scripts/build.mjs. Do not edit. */\n";
  // The base block also matches [data-theme="light"], so a light subtree inside a dark page gets the light values back.
  const baseSel = base.selector ?? ":root";
  out += rule(baseSel, lines(tokens, (t) => t.value, base.declarations, null), "");
  out += supports(baseSel, relLines(tokens, (t) => t.value), "");
  for (const [mode, def] of Object.entries(modeDefs)) {
    const list = tokens.filter((t) => changes(t, mode));
    if (!list.length) continue;
    const pick = (t) => (mode in t.modes ? t.modes[mode] : t.value);
    const body = lines(list, pick, def.declarations, mode);
    const rel = relLines(list, pick);
    for (const { media, supports: cond, selector } of def.blocks) {
      const wrap = media ? `@media ${media}` : cond ? `@supports ${cond}` : null;
      const pad = wrap ? "  " : "";
      let block = rule(selector, body, pad) + supports(selector, rel, pad);
      if (extras) {
        for (const [pseudo, props] of Object.entries(def.rules ?? {})) {
          const sel = selector.split(/,\s*/).map((s) => `${s} ${pseudo}`).join(", ");
          block += "\n" + rule(sel, Object.entries(props).map(([k, v]) => `${k}: ${cssValue(v)};`), pad);
        }
      }
      out += wrap ? `\n${wrap} {\n${block}}\n` : `\n${block}`;
    }
  }
  return out;
}

// A mode a token lacks falls back along this chain, as it does in the CSS cascade.
const FALLBACK = { "increased-dark": ["increased-dark", "dark"] };

export function buildJs({ modeDefs, tokens }) {
  const resolve = resolver(tokens);
  // Number-kind tokens (opacity, z, weight, leading) become JS numbers.
  const value = (t, mode) => {
    const v = resolve(valueIn(t, mode), mode);
    if (isNumberToken(t)) return numeric(v);
    return isMath(v) ? `${evaluate(v)}px` : v;
  };
  const base = Object.fromEntries(tokens.map((t) => [cssName(t.path), value(t, null)]));
  // A mode lists every token whose resolved value differs from base, aliases included,
  // so { ...tokens, ...modes[m] } is the full set for that mode.
  const table = (mode) => {
    const chain = FALLBACK[mode] ?? mode;
    return Object.fromEntries(
      tokens.map((t) => [cssName(t.path), value(t, chain)]).filter(([name, v]) => v !== base[name]),
    );
  };
  const modes = Object.fromEntries(Object.keys(modeDefs).map((m) => [m, table(m)]));
  return (
    "// Generated from tokens.json by scripts/build.mjs. Do not edit.\n" +
    "// `tokens` holds base values. `modes.<mode>` holds every token whose value differs in that mode,\n" +
    "// so { ...tokens, ...modes[mode] } is the full set.\n" +
    `export const tokens = ${JSON.stringify(base, null, 2)};\n\n` +
    `export const modes = ${JSON.stringify(modes, null, 2)};\n`
  );
}

// ---- Swift ----

export function parseColor(s) {
  let m = s.match(/^#([0-9a-f]{6})$/i);
  if (m) {
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  m = s.match(/^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/);
  if (m) return [+m[1], +m[2], +m[3], +m[4]];
  throw new Error(`unsupported color ${s}`);
}

const num = (x) => {
  const s = String(Math.round(x * 10000) / 10000);
  return s.includes(".") ? s : `${s}.0`;
};
const rgba = (s) => {
  const [r, g, b, a] = parseColor(s);
  return `RGBA(${num(r / 255)}, ${num(g / 255)}, ${num(b / 255)}, ${num(a)})`;
};

// Length in points: "16px" -> 16, "0" -> 0.
export function points(s) {
  const m = String(s).match(/^(-?[\d.]+)(px)?$/);
  if (!m) throw new Error(`not a length: ${s}`);
  return Number(m[1]);
}

// The Swift section for a token, or null when it is web-only.
// A unitless number: a JS number, and in Swift a Number. A web-only one is still a number in the JS (motion.press).
export const isNumberToken = (t) => ["leading", "opacity", "weight", "z"].includes(t.path[0]) || t.type === "number";

export function swiftKind(t) {
  if (t.webOnly) return null;
  if (t.type === "color") return "Color";
  if (t.path[0] === "font" || t.type === "shadow") return null; // CSS font stacks and box-shadows
  if (isNumberToken(t)) return "Number";
  if (t.path[0] === "tracking") return "Em";
  if (t.type === "duration") return "Duration";
  if (t.type === "cubicBezier") return "Curve";
  if (t.type === "dimension" || t.path[0] === "tap") return "Length";
  throw new Error(`no Swift mapping for ${t.path.join(".")} (${t.type})`);
}

const DOC = {
  Color: "sRGB components 0...1: light, dark, and increased-contrast light and dark.",
  Length: "Lengths in points (CSS px = pt).",
  Compact: "Lengths in points for compact density. Only the tokens that change.",
  Number: "Unitless: line-height multipliers, opacities, font weights, z-index, the glass strength and its materials.",
  Em: "Letter spacing as a fraction of the font size.",
  Duration: "Durations in seconds.",
  Curve: "Cubic Bezier control points (x1, y1, x2, y2).",
};

export function buildSwift({ tokens }) {
  const resolve = resolver(tokens);
  const sections = Object.fromEntries(Object.keys(DOC).map((k) => [k, []]));
  for (const t of tokens) {
    const kind = swiftKind(t);
    if (!kind) continue;
    const name = swiftName(t.path);
    const base = resolve(t.value, null);
    const line = (k, rest) => sections[k].push(`public static let ${name}${rest}`);
    if (kind === "Color") {
      // Fallbacks: increased-dark -> dark -> base, increased -> base. Aliases follow the same chain.
      const pick = (...modes) => rgba(resolve(valueIn(t, modes), modes));
      const light = rgba(base), dark = pick("dark");
      const incLight = pick("increased"), incDark = pick("increased-dark", "dark");
      line("Color", incLight === light && incDark === dark
        ? ` = ColorPair(light: ${light}, dark: ${dark})`
        : ` = ColorPair(light: ${light}, dark: ${dark}, increasedLight: ${incLight}, increasedDark: ${incDark})`);
    } else if (kind === "Length") {
      line("Length", `: Double = ${num(isMath(base) ? evaluate(base) : points(base))}`);
      if ("compact" in t.modes) line("Compact", `: Double = ${num(points(resolve(t.modes.compact, "compact")))}`);
    } else if (kind === "Number") {
      line("Number", `: Double = ${num(numeric(base))}`);
      // A number that differs in dark (a material floor) gets its own constant; colors carry dark in ColorPair.
      if ("dark" in t.modes) {
        const dark = numeric(resolve(t.modes.dark, "dark"));
        if (dark !== numeric(base)) line("Number", `Dark: Double = ${num(dark)}`);
      }
    } else if (kind === "Em") {
      line("Em", `: Double = ${num(Number(base.replace(/em$/, "")))}`);
    } else if (kind === "Duration") {
      const m = base.match(/^([\d.]+)(ms|s)$/);
      if (!m) throw new Error(`bad duration ${base}`);
      line("Duration", `: Double = ${num(m[2] === "ms" ? m[1] / 1000 : +m[1])}`);
    } else {
      const m = base.match(/^cubic-bezier\(([^)]+)\)$/);
      if (!m) throw new Error(`bad curve ${base}`);
      line("Curve", ` = Bezier(${m[1].split(",").map((x) => num(Number(x))).join(", ")})`);
    }
  }
  const body = Object.entries(sections)
    .map(([k, lines]) => `    /// ${DOC[k]}\n    public enum ${k} {\n${lines.map((l) => `        ${l}`).join("\n")}\n    }`)
    .join("\n\n");
  return `// Generated from tokens.json by scripts/build.mjs. Do not edit.
// Values only: no SwiftUI or UIKit import. Glamor wraps these in Color, Font, and Animation.
// Web-only tokens (font stacks, box-shadows) are not here.

public enum GlamorTokens {
    public struct RGBA: Equatable, Sendable {
        public let red, green, blue, alpha: Double
        public init(_ red: Double, _ green: Double, _ blue: Double, _ alpha: Double) {
            self.red = red; self.green = green; self.blue = blue; self.alpha = alpha
        }
    }

    /// Increased-contrast values default to the normal ones.
    public struct ColorPair: Equatable, Sendable {
        public let light, dark, increasedLight, increasedDark: RGBA
        public init(light: RGBA, dark: RGBA, increasedLight: RGBA? = nil, increasedDark: RGBA? = nil) {
            self.light = light; self.dark = dark
            self.increasedLight = increasedLight ?? light; self.increasedDark = increasedDark ?? dark
        }
    }

    public struct Bezier: Equatable, Sendable {
        public let x1, y1, x2, y2: Double
        public init(_ x1: Double, _ y1: Double, _ x2: Double, _ y2: Double) {
            self.x1 = x1; self.y1 = y1; self.x2 = x2; self.y2 = y2
        }
    }

${body}
}
`;
}

// ---- Email ----
// An email cannot read CSS variables, so the email layout gets resolved values: one JSON file, light and dark hex per role,
// a few sizes and one font stack. The role names are the class names the layout hangs its dark rules on
// (bg- background, bd- border, t- text). Every value is opaque hex: no alias, no alpha, no var().
export const EMAIL_ROLES = [
  ["bg-page", "surface.page"], ["bg-card", "surface.card"], ["bd-card", "border.default"],
  ["t-ink", "text.primary"], ["t-body", "text.secondary"], ["t-muted", "text.muted"], ["t-link", "text.link"],
  ["bg-btn", "accent._"], ["bd-btn", "accent.edge"], ["t-btn", "accent.contrast"],
  ["bg-note", "accent.subtle"], ["bd-note", "accent.subtle-border"], ["t-note", "accent.subtle-fg"],
  ["bg-success", "status.success.bg"], ["bd-success", "status.success.border"], ["t-success", "status.success.text"],
  ["bg-warning", "status.warning.bg"], ["bd-warning", "status.warning.border"], ["t-warning", "status.warning.text"],
  ["bg-danger", "status.danger.bg"], ["bd-danger", "status.danger.border"], ["t-danger", "status.danger.text"],
  ["bg-info", "status.info.bg"], ["bd-info", "status.info.border"], ["t-info", "status.info.text"],
];
export const EMAIL_SIZES = [
  ["body", "text.lg"], ["small", "text.sm"], ["title", "text.3xl"], ["button", "text.lg"],
  ["radiusCard", "radius.md"], ["radiusButton", "radius.sm"], ["radiusNotice", "radius.sm"], ["tap", "tap.min"],
];
// Mail clients drop web fonts (they load no remote font), so the brand faces are not in the stack.
export const EMAIL_FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";

export function buildEmail({ tokens }) {
  const resolve = resolver(tokens);
  const byKey = new Map(tokens.map((t) => [t.path.join("."), t]));
  const token = (key) => {
    const t = byKey.get(key);
    if (!t) throw new Error(`email: no token ${key}`);
    return t;
  };
  const hex = (key, mode) => {
    const [r, g, b, a] = parseColor(resolve(valueIn(token(key), mode), mode));
    if (a !== 1) throw new Error(`email: ${key} is not opaque in ${mode ?? "light"}`);
    return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  };
  const roles = Object.fromEntries(EMAIL_ROLES.map(([role, key]) => [role, { token: key, light: hex(key, null), dark: hex(key, "dark") }]));
  const size = Object.fromEntries(EMAIL_SIZES.map(([name, key]) => {
    const v = resolve(valueIn(token(key), null), null);
    if (!/^\d+(\.\d+)?px$/.test(String(v))) throw new Error(`email: size ${name} (${key}) is not a plain px length: ${v}`);
    return [name, v];
  }));
  return `${JSON.stringify({ $generated: "Generated from tokens.json by scripts/build.mjs. Do not edit.", roles, size, font: EMAIL_FONT }, null, 2)}\n`;
}

// ---- Docs ----
// The page that covers a group in more depth, linked from its section of docs/tokens.md.
export const GROUP_PAGES = {
  accent: "consumers.md#the-accent-family", breakpoint: "breakpoints.md", category: "categories.md", control: "sizes.md", dur: "motion.md",
  ease: "motion.md", glass: "glass.md", guard: "motion.md", hold: "motion.md", illustration: "illustration.md", material: "glass.md",
  motion: "motion.md", severity: "severity.md", shift: "motion.md", status: "status.md", terminal: "terminal.md", text: "sizes.md", tone: "tones.md",
};

const byGroup = (tokens) => {
  const groups = new Map();
  for (const t of tokens) groups.set(t.path[0], [...(groups.get(t.path[0]) ?? []), t]);
  return groups;
};

export function buildTokenList({ tokens }) {
  const resolve = resolver(tokens);
  const value = (t, mode) => {
    const v = resolve(valueIn(t, mode), mode);
    // Hex is written in lower case, so a colour does not read as a code or an issue key in running text.
    return isMath(v) ? `${evaluate(v)}${isNumberToken(t) ? "" : "px"}` : v.replace(/#[0-9A-F]{6}\b/gi, (hex) => hex.toLowerCase());
  };
  const row = (cells) => `| ${cells.map((c) => String(c).replace(/\s+/g, " ").replace(/\|/g, "\\|")).join(" | ")} |`;
  const code = (s) => `\`${s}\``;
  let out = `<!-- Generated from tokens.json by scripts/build.mjs. Do not edit. -->
# Every token

All ${tokens.length} tokens of \`tokens.json\`, by group. Aliases are resolved to the value they give. The values are the default ones; a Dark column appears where a group has a token that changes in dark. The Increase contrast, compact, coarse pointer and reduced-motion values are in \`modes\` in [tokens/web/tokens.js](../tokens/web/tokens.js), and [consumers.md](consumers.md#modes) says when each mode applies.

Swift names are inside \`GlamorTokens\`; "web only" means the token is not in the Swift file. The accent family shows the values of the Efolusi copper: on the web it [follows \`--accent\`](consumers.md#the-accent-family).

Jump to the [palette](#palette): every colour token in one picture per mode.
`;
  for (const [group, list] of byGroup(tokens)) {
    const dark = list.some((t) => value(t, "dark") !== value(t, null));
    const use = list.some((t) => t.description);
    const head = ["Token", "CSS", "Swift", dark ? "Light" : "Value", ...(dark ? ["Dark"] : []), ...(use ? ["Use"] : [])];
    out += `\n## ${group}\n\n${GROUP_PAGES[group] ? `More in [${GROUP_PAGES[group].split("#")[0]}](${GROUP_PAGES[group]}).\n\n` : ""}`;
    out += `${row(head)}\n|${"---|".repeat(head.length)}\n`;
    for (const t of list) {
      const kind = swiftKind(t);
      out += `${row([
        code(t.path.join(".")), code(`--${cssName(t.path)}`), kind ? code(`${kind}.${swiftName(t.path)}`) : "web only", code(value(t, null)),
        ...(dark ? [code(value(t, "dark"))] : []), ...(use ? [t.description ?? ""] : []),
      ])}\n`;
    }
  }
  out += `
## Palette

Every colour token on the page ground of its mode. A see-through colour shows the ground behind it.

![Every colour token by group, in light mode, on the light page ground](palette-light.svg)

![Every colour token by group, in dark mode, on the dark page ground](palette-dark.svg)
`;
  return out;
}

// One picture per mode: a swatch per colour token under its group's name, drawn with the tokens' own ground, text and border.
export const buildPalette = (mode) => ({ tokens }) => {
  const resolve = resolver(tokens);
  const colors = tokens.filter((t) => t.type === "color");
  const byKey = new Map(tokens.map((t) => [t.path.join("."), t]));
  const value = (t) => resolve(valueIn(t, mode), mode);
  const of = (key) => value(byKey.get(key));
  const [columns, pitch, left, step] = [6, 156, 24, 50];
  let y = 24, body = "";
  for (const [group, list] of byGroup(colors)) {
    body += `<text x="${left}" y="${y + 12}" font-size="14" font-weight="600" fill="${of("text.primary")}">${group}</text>\n`;
    y += 24;
    list.forEach((t, i) => {
      const x = left + (i % columns) * pitch, top = y + Math.floor(i / columns) * step;
      const leaf = t.path.slice(1).join(".").replace(/^_$/, group);
      body += `<rect x="${x}" y="${top}" width="144" height="22" rx="4" fill="${value(t)}" stroke="${of("border.control")}"/>`;
      body += `<text x="${x}" y="${top + 36}" font-size="11" fill="${of("text.secondary")}">${leaf}</text>\n`;
    });
    y += Math.ceil(list.length / columns) * step + 12;
  }
  const width = left * 2 + columns * pitch - 12;
  return `<!-- Generated from tokens.json by scripts/build.mjs. Do not edit. -->
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${y}" viewBox="0 0 ${width} ${y}" role="img" aria-label="Every colour token in ${mode ?? "light"} mode" font-family="ui-sans-serif, system-ui, sans-serif">
<rect width="${width}" height="${y}" fill="${of("surface.page")}"/>
${body}</svg>
`;
};

export const OUTPUTS = {
  "tokens/web/tokens.css": buildCss,
  "tokens/web/colors.css": part("colors"),
  "tokens/web/typography.css": part("typography"),
  "tokens/web/spacing.css": part("spacing"),
  "tokens/web/effects.css": part("effects"),
  "tokens/web/tokens.js": buildJs,
  "tokens/native/GlamorTokens.swift": buildSwift,
  "tokens/email/email-tokens.json": buildEmail,
  "docs/tokens.md": buildTokenList,
  "docs/palette-light.svg": buildPalette(null),
  "docs/palette-dark.svg": buildPalette("dark"),
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = load();
  const check = process.argv.includes("--check");
  const stale = [];
  for (const [file, build] of Object.entries(OUTPUTS)) {
    const out = build(src);
    const path = join(ROOT, file);
    if (!check) writeFileSync(path, out);
    else {
      let cur = "";
      try { cur = readFileSync(path, "utf8"); } catch {}
      if (cur !== out) stale.push(file);
    }
  }
  if (stale.length) {
    console.error(`out of date, run npm run build: ${stale.join(", ")}`);
    process.exit(1);
  }
  console.log(check ? "exports up to date" : `built ${Object.keys(OUTPUTS).length} files from ${src.tokens.length} tokens`);
}
