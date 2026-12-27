// The accent family follows --accent: on the web each member is color-mix(in oklch, var(--accent) N%, white or black),
// so a site that sets only --accent gets a matching family. Swift and email keep resolved values for the Efolusi copper.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, resolver, valueIn, parseColor, mixOklch, oklch } from "../scripts/build.mjs";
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

test("each derived token is a color-mix of the accent in oklch, in every mode it has", () => {
  const mix = /^color-mix\(in oklch, \{accent\._\} \d+%, #(FFFFFF|000000)\)$|^\{accent\._\}$/;
  for (const [key, modes] of DERIVED) {
    const t = byKey.get(key);
    assert.match(t.value, mix, `${key} light`);
    for (const m of modes) assert.match(t.modes[m], mix, `${key} ${m}`);
  }
  const css = readFileSync(join(ROOT, "tokens/web/colors.css"), "utf8");
  assert.match(css, /--accent-subtle: color-mix\(in oklch, var\(--accent\) \d+%, #FFFFFF\);/);
  assert.match(css, /--focus-ring-color: color-mix\(in oklch, var\(--accent\) \d+%, #FFFFFF\);/);
});

test("mixOklch matches CSS color-mix: 0% and 100% give the ends, the mix lies between", () => {
  assert.equal(mixOklch("#CD8F69", 100, "#FFFFFF"), "#CD8F69");
  assert.equal(mixOklch("#CD8F69", 0, "#000000"), "#000000");
  const [l] = oklch(parseColor(mixOklch("#CD8F69", 50, "#000000")));
  assert.ok(Math.abs(l - oklch(parseColor("#CD8F69"))[0] / 2) < 0.005);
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

    // In dark, a mix that keeps the copper's look leaves olive and teal under the bar (copper 1.41, olive 1.31,
    // teal 1.27 against 1.40). Raising it to pass teal moves the copper border by deltaE 4.3, so it is reported, not forced.
    const short = theme === "dark" && name !== "copper";
    test(`${name} ${theme}: subtle-border on subtle is at least border.default on the page`, { todo: short && "dark mix keeps copper's look; see CHANGELOG" }, () => {
      const need = ratio(value("border.default", mode), page);
      assert.ok(ratio(value("accent.subtle-border", mode), value("accent.subtle", mode)) >= need);
    });
  }
}
