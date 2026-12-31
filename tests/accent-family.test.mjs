// The accent family follows --accent: on the web each member is a relative colour of the accent,
// oklch(from var(--accent) L calc(c * K) calc(h + N)), so a site that sets only --accent gets a matching family. Swift and email keep resolved values for the Efolusi copper.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, resolver, buildCss, valueIn, parseColor, relativeOklch, hueTurn, oklch } from "../scripts/build.mjs";
import { ratio } from "../scripts/check-contrast.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = load();
const byKey = new Map(src.tokens.map((t) => [t.path.join("."), t]));

// Every token whose value is now derived from accent._, with the modes that have their own mix.
export const DERIVED = [
  ["accent.hover", []], ["accent.active", []], ["accent.subtle", ["dark"]], ["accent.subtle-border", ["dark"]],
  ["accent.subtle-fg", ["dark"]], ["accent.edge", ["dark"]], ["accent.warm", []], ["accent.soft", []], ["accent.text", ["dark"]],
  ["focus.ring-color", ["dark"]], ["illustration.accent-top", []], ["illustration.accent-left", []], ["illustration.accent-right", []],
];

// Resolve a token as if the site had set --accent to `accent`.
const withAccent = (accent) => {
  const tokens = src.tokens.map((t) => (t.path.join(".") === "accent._" ? { ...t, value: accent, modes: {} } : t));
  const resolve = resolver(tokens);
  const map = new Map(tokens.map((t) => [t.path.join("."), t]));
  return (key, mode) => parseColor(resolve(valueIn(map.get(key), mode), mode)).slice(0, 3);
};

// The Efolusi copper, an olive and a teal from the category palette (category.3 and category.5), and a vivid blue.
// A vivid blue (#0055FF) checks the claims where the result can leave sRGB.
const ACCENTS = { copper: "#CD8F69", olive: "#928409", teal: "#0B83A7", blue: "#0055FF" };
const MODES = { light: null, dark: "dark" };
// With both Increase contrast modes. increased-dark falls back to dark, as in the CSS.
const ALL_MODES = { ...MODES, increased: "increased", "increased-dark": ["increased-dark", "dark"] };
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

test("each derived token is a relative colour of the accent, in every mode it has", () => {
  const mix = /^oklch\(from \{accent\._\} (\d*\.?\d+|calc\(l [+-] \d*\.?\d+\)) calc\(c \* \d*\.?\d+\) calc\(h [+-] \d+(?: [+-] clamp\(0, h - \d+, \d+\))*\)\)$|^\{accent\._\}$/;
  for (const [key, modes] of DERIVED) {
    const t = byKey.get(key);
    assert.match(t.value, mix, `${key} light`);
    for (const m of modes) assert.match(t.modes[m], mix, `${key} ${m}`);
  }
  const css = readFileSync(join(ROOT, "tokens/web/colors.css"), "utf8");
  assert.match(css, /--accent-subtle: oklch\(from var\(--accent\) 0\.285 /, "dark");
  assert.match(css, /--focus-ring-color: oklch\(from var\(--accent\) 0\.764 /, "dark");
});

test("relativeOklch: the accent's own lightness, chroma and hue give the accent back; a step and a turn move only those", () => {
  const [L, C, H] = oklch(parseColor("#CD8F69"));
  assert.equal(relativeOklch("#CD8F69", "calc(l + 0)", 1, 0), "#CD8F69");
  assert.equal(relativeOklch("#CD8F69", L, 1, 0), "#CD8F69");
  const [l2, c2, h2] = oklch(parseColor(relativeOklch("#CD8F69", "calc(l - 0.1)", 0.5, 10)));
  assert.ok(Math.abs(l2 - (L - 0.1)) < 0.005 && Math.abs(c2 - C / 2) < 0.005 && Math.abs(h2 - (H + 10)) < 1.5, `${l2} ${c2} ${h2}`);
});

test("hueTurn: a fixed turn, and clamp terms that shrink the turn to 0 between 117 and 148 degrees, then grow it back", () => {
  const turn = "+ 18 - clamp(0, h - 99, 18) + clamp(0, h - 148, 18)";
  // [accent hue, turn], worked by hand from clamp(min, v, max) = max(min, min(v, max)).
  for (const [h, want] of [[52, 18], [99, 18], [108, 9], [117, 0], [130, 0], [148, 0], [157, 9], [166, 18], [250, 18]]) {
    assert.equal(hueTurn(turn, h), want, `h ${h}`);
  }
  assert.equal(hueTurn("+ 18", 40), 18);
  assert.equal(hueTurn("- 4", 40), -4);
  assert.throws(() => hueTurn("+ 18 * 2", 40), /bad hue turn/);
  assert.throws(() => hueTurn("", 40), /bad hue turn/);
});

// The copper look is approved: with the Efolusi accent every derived value stays within deltaE OK x100 2 of the old one.
test("copper: every derived value is within deltaE OK 2 of the approved value", () => {
  const lab = (rgb) => { const [l, c, h] = oklch(rgb); const r = ((h || 0) * Math.PI) / 180; return [l, c * Math.cos(r), c * Math.sin(r)]; };
  const dE = (a, b) => { const x = lab(parseColor(a)), y = lab(parseColor(b)); return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  // [token, light, dark] as approved before the family was derived.
  const approved = [
    ["accent.hover", "#DBA582", "#DBA582"], ["accent.active", "#BD805A", "#BD805A"], ["accent.subtle", "#F4E9D2", "#3A2418"],
    ["accent.subtle-border", "#EFCFAC", "#5A3622"], ["accent.subtle-fg", "#5C3A1F", "#EFCFAC"], ["accent.edge", "#A0693C", "#CD8F69"],
    ["accent.warm", "#C08A5A", "#C08A5A"], ["accent.soft", "#DFB585", "#DFB585"], ["focus.ring-color", "#7A4E2B", "#DBA582"],
    ["illustration.accent-top", "#E7B496", "#E7B496"], ["illustration.accent-left", "#CD8F69", "#CD8F69"], ["illustration.accent-right", "#7A4E2B", "#7A4E2B"],
  ];
  const resolve = resolver(src.tokens);
  for (const [key, light, dark] of approved) {
    for (const [mode, want] of [[null, light], ["dark", dark]]) {
      const got = resolve(valueIn(byKey.get(key), mode), mode);
      assert.ok(dE(got, want) <= 2, `${key} ${mode ?? "light"}: ${got} vs ${want}, dE ${dE(got, want).toFixed(2)}`);
    }
  }
});

for (const [name, accent] of Object.entries(ACCENTS)) {
  for (const [theme, mode] of Object.entries(MODES)) {
    const value = withAccent(accent);
    const page = value("surface.page", mode);

    test(`${name} ${theme}: every derived token keeps the accent's hue within 20 degrees`, () => {
      const hue = oklch(parseColor(accent))[2];
      for (const [key] of DERIVED) {
        const c = oklch(value(key, mode));
        if (c[1] < 0.02) continue; // too grey to have a hue
        assert.ok(hueGap(c[2], hue) <= 20, `${key}: hue ${c[2].toFixed(1)} vs ${hue.toFixed(1)}`);
      }
    });

    test(`${name} ${theme}: subtle-fg reads 4.5:1 on subtle, the focus ring 3:1 on the page`, () => {
      assert.ok(ratio(value("accent.subtle-fg", mode), value("accent.subtle", mode)) >= 4.5);
      assert.ok(ratio(value("focus.ring-color", mode), page) >= 3);
    });

    test(`${name} ${theme}: subtle-border on subtle is at least border.default on the page`, () => {
      const need = ratio(value("border.default", mode), page);
      assert.ok(ratio(value("accent.subtle-border", mode), value("accent.subtle", mode)) >= need);
    });

    // A selected row must not read as a success verdict: the selection tint and its border stay 30 degrees of OKLCH hue
    // from every success token (better-colors counts 15 degrees as the same colour; 30 leaves room for gamut clipping).
    test(`${name} ${theme}: the selection tint and its border stay 30 degrees from the success hue`, () => {
      for (const key of ["accent.subtle", "accent.subtle-border"]) {
        const h = oklch(value(key, mode))[2];
        for (const s of SUCCESS) {
          const gap = hueGap(h, oklch(value(s, mode))[2]);
          assert.ok(gap >= 30, `${key} hue ${h.toFixed(1)} vs ${s}: ${gap.toFixed(1)} degrees`);
        }
      }
    });

    // Warning, danger and info are measured, not gated: a warm accent such as the copper sits close to warning by nature.
    test(`${name} ${theme}: report the selection tint's hue gap and chroma`, (t) => {
      const [, c, h] = oklch(value("accent.subtle", mode));
      const gaps = ["warning", "danger", "info"].map((s) =>
        `${s} ${Math.min(...["bg", "border", "solid"].map((p) => hueGap(h, oklch(value(`status.${s}.${p}`, mode))[2]))).toFixed(1)}`);
      t.diagnostic(`accent.subtle C ${c.toFixed(3)}; smallest hue gap: ${gaps.join(", ")}`);
    });
  }
}

for (const [name, accent] of Object.entries(ACCENTS)) {
  for (const [theme, mode] of Object.entries(ALL_MODES)) {
    test(`${name} ${theme}: accent.text reads 4.5:1 on the page, card, panel, sunken and subtle grounds`, () => {
      const value = withAccent(accent);
      for (const ground of ["surface.page", "surface.card", "surface.panel", "surface.sunken", "surface.subtle"]) {
        const r = ratio(value("accent.text", mode), value(ground, mode));
        assert.ok(r >= 4.5, `accent.text on ${ground}: ${r.toFixed(2)}`);
      }
    });
  }
}

// The edge follows the accent in both Increase contrast modes. There border.default is the control edge, the hardest ground.
const EDGE_GROUNDS = ["surface.page", "surface.card", "surface.elevated", "surface.sunken", "surface.track", "border.default"];
for (const [name, accent] of Object.entries({ ...ACCENTS, "olive #3C4110": "#3C4110" })) {
  test(`${name}: accent.edge keeps the accent's hue and reads 3:1 on every ground with Increase contrast`, () => {
    const value = withAccent(accent);
    const hue = oklch(parseColor(accent))[2];
    for (const [theme, mode] of Object.entries(ALL_MODES).filter(([m]) => m.startsWith("increased"))) {
      const edge = value("accent.edge", mode);
      assert.ok(hueGap(oklch(edge)[2], hue) <= 20, `${theme}: hue ${oklch(edge)[2].toFixed(1)} vs ${hue.toFixed(1)}`);
      for (const ground of EDGE_GROUNDS) {
        const r = ratio(edge, value(ground, mode));
        assert.ok(r >= 3, `${theme} accent.edge on ${ground}: ${r.toFixed(2)}`);
      }
    }
  });
}

test("the Increase contrast edge is written in the web CSS as a relative colour of --accent, after its hex", () => {
  const css = buildCss(src);
  for (const [hex, l, c] of [["#443B32", "0.36", "0.22"], ["#EED4B9", "0.885", "0.5"]]) {
    const at = css.indexOf(`--accent-edge: ${hex};`);
    const rel = css.indexOf(`--accent-edge: oklch(from var(--accent) ${l} calc(c * ${c}) calc(h + 17));`);
    assert.ok(at > 0 && rel > at, `${hex} then its relative form`);
  }
});

// Status text on a selected row: every status text colour reads 4.5:1 on the selection tint, for every sample accent,
// in light, dark and both Increase contrast modes.
for (const [name, accent] of Object.entries({ ...ACCENTS, "olive #3C4110": "#3C4110" })) {
  test(`${name}: status text reads 4.5:1 on the selection tint in every mode`, () => {
    const value = withAccent(accent);
    for (const [theme, mode] of Object.entries(ALL_MODES)) {
      for (const s of ["success", "warning", "danger", "info"]) {
        const r = ratio(value(`status.${s}.text`, mode), value("accent.subtle", mode));
        assert.ok(r >= 4.5, `${theme} status.${s}.text on accent.subtle: ${r.toFixed(2)}`);
      }
    }
  });
}

const SUCCESS = ["status.success.bg", "status.success.border", "status.success.solid"];

// The Zoyya olive (#3C4110) gave a mint selection, 16 degrees from success, before the turn shrank near green.
test("olive #3C4110: the light selection tint is the approved pale olive", () => {
  const value = withAccent("#3C4110");
  const hex = (key) => `#${value(key, null).map((c) => c.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  assert.equal(hex("accent.subtle"), "#E9EDDA");
  assert.equal(hex("accent.subtle-border"), "#D3DAB9");
});

// An accent whose own hue lies between about 118 and 183 degrees is green: no turn keeps its tint 30 degrees from success.
// Below 148 the light tint sits at the accent's own hue; from 148 to 166 it sits at 2h - 148 (light fails to about 165);
// dark turns -4, so dark fails up to about 183. That is a product decision, so the check names the accent.
// [accent, the mode whose tint comes too close], hues measured by oklch().
for (const [accent, mode] of [["#4E8A3C", null], ["#248E56", null], ["#248E56", "dark"]]) {
  test(`a green accent ${accent} fails the success gap by name in ${mode ?? "light"}`, () => {
    const value = withAccent(accent);
    const hue = oklch(parseColor(accent))[2];
    assert.ok(hue > 118 && hue < 183, `sample hue ${hue}`);
    const gap = hueGap(oklch(value("accent.subtle", mode))[2], oklch(value("status.success.solid", mode))[2]);
    assert.ok(gap < 30, `a green accent ${accent} (hue ${hue.toFixed(1)}) cannot keep a selection 30 degrees from success: ${gap.toFixed(1)}`);
  });
}

// Copper, teal and blue keep every byte: the shrinking turn is 18 (17) for any hue outside 99 to 166 degrees.
test("copper, teal and blue: the selection tint and border are the values of the fixed turn", () => {
  for (const accent of [ACCENTS.copper, ACCENTS.teal, ACCENTS.blue]) {
    const value = withAccent(accent);
    const hex = (key) => `#${value(key, null).map((c) => c.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    assert.equal(hex("accent.subtle"), relativeOklch(accent, 0.937, 0.37, 18), `${accent} subtle`);
    assert.equal(hex("accent.subtle-border"), relativeOklch(accent, 0.873, 0.64, 17), `${accent} subtle-border`);
  }
  assert.equal(withAccent(ACCENTS.copper)("accent.subtle", null).join(","), parseColor("#F9E7D2").slice(0, 3).join(","));
});

// A browser without relative colour keeps a custom property as written, and every var() of it fails. So each block writes the
// resolved hex first, and the relative form again inside @supports (color: oklch(from red l c h)).
test("the web CSS writes each derived token as hex first, then the relative form inside @supports", () => {
  const resolve = resolver(src.tokens);
  const SUPPORTS = "@supports (color: oklch(from red l c h)) {";
  for (const file of ["tokens/web/colors.css", "tokens/web/tokens.css"]) {
    // Walk the file: the selector of each rule, and whether it sits inside the relative-colour @supports.
    const lines = readFileSync(join(ROOT, file), "utf8").split("\n");
    const fallback = new Map(), relative = new Map();
    let depth = 0, inside = -1, selector = "", context = "";
    for (const line of lines) {
      const t = line.trim();
      if (t.endsWith("{")) {
        if (t === SUPPORTS) inside = depth;
        else if (t.startsWith("@")) { if (depth === 0) context = t; }
        else { selector = t.slice(0, -1).trim(); if (depth === 0) context = ""; }
        depth++;
        continue;
      }
      if (t === "}") { depth--; if (depth === inside) inside = -1; continue; }
      const m = t.match(/^(--[\w-]+): (.*);$/);
      if (!m) continue;
      const at = `${context}${selector}|${m[1]}`;
      if (inside >= 0) { assert.match(m[2], /^oklch\(from /, `${file} ${at}: only relative forms inside @supports`); relative.set(at, m[2]); }
      else { assert.doesNotMatch(m[2], /oklch\(from/, `${file} ${at}: a relative form outside @supports`); if (relative.has(at)) assert.fail(`${file} ${at}: hex after its relative form`); fallback.set(at, m[2]); }
    }
    assert.ok(relative.size > 0, `${file}: no @supports block`);
    for (const at of relative.keys()) assert.ok(fallback.has(at), `${file} ${at}: relative form with no hex fallback in the same rule`);
    // Each fallback hex is the resolver's value for that token in that mode.
    const dark = [...fallback.keys()].find((k) => k.startsWith('[data-theme="dark"]|'))?.split("|")[0];
    for (const [key, modes] of DERIVED) {
      const name = `--${key.replace("._", "").replace(".", "-")}`;
      const base = [...fallback.keys()].find((k) => k.endsWith(`|${name}`));
      if (byKey.get(key).value.startsWith("oklch(from")) assert.equal(fallback.get(base), resolve(valueIn(byKey.get(key), null), null), `${file} ${key} light`);
      for (const m of modes) {
        if (!String(byKey.get(key).modes[m]).startsWith("oklch(from")) continue;
        assert.equal(fallback.get(`${dark}|${name}`), resolve(valueIn(byKey.get(key), m), m), `${file} ${key} ${m}`);
      }
    }
  }
});

test("the resolver throws when a relative colour is left unresolved (an accent that is not six-digit hex)", () => {
  const tokens = src.tokens.map((t) => (t.path.join(".") === "accent._" ? { ...t, value: "rgb(10 20 30)", modes: {} } : t));
  const map = new Map(tokens.map((t) => [t.path.join("."), t]));
  assert.throws(() => resolver(tokens)(valueIn(map.get("accent.subtle"), null), null), /oklch\(from/);
});
