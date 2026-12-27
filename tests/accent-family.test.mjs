// The accent family follows --accent: on the web each member is a relative colour of the accent,
// oklch(from var(--accent) L calc(c * K) calc(h + N)), so a site that sets only --accent gets a matching family. Swift and email keep resolved values for the Efolusi copper.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, resolver, valueIn, parseColor, relativeOklch, oklch } from "../scripts/build.mjs";
import { ratio } from "../scripts/check-contrast.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = load();
const byKey = new Map(src.tokens.map((t) => [t.path.join("."), t]));

// Every token whose value is now derived from accent._, with the modes that have their own mix.
export const DERIVED = [
  ["accent.hover", []], ["accent.active", []], ["accent.subtle", ["dark"]], ["accent.subtle-border", ["dark"]],
  ["accent.subtle-fg", ["dark"]], ["accent.edge", ["dark"]], ["accent.warm", []], ["accent.soft", []],
  ["focus.ring-color", ["dark"]], ["illustration.accent-top", []], ["illustration.accent-left", []], ["illustration.accent-right", []],
];

// Resolve a token as if the site had set --accent to `accent`.
const withAccent = (accent) => {
  const tokens = src.tokens.map((t) => (t.path.join(".") === "accent._" ? { ...t, value: accent, modes: {} } : t));
  const resolve = resolver(tokens);
  const map = new Map(tokens.map((t) => [t.path.join("."), t]));
  return (key, mode) => parseColor(resolve(valueIn(map.get(key), mode), mode)).slice(0, 3);
};

// The Efolusi copper, and an olive and a teal from the category palette (category.3 and category.5).
const ACCENTS = { copper: "#CD8F69", olive: "#928409", teal: "#0B83A7" };
const MODES = { light: null, dark: "dark" };
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

test("each derived token is a relative colour of the accent, in every mode it has", () => {
  const mix = /^oklch\(from \{accent\._\} (\d*\.?\d+|calc\(l [+-] \d*\.?\d+\)) calc\(c \* \d*\.?\d+\) calc\(h [+-] \d+\)\)$|^\{accent\._\}$/;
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
  }
}
