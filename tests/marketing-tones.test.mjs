import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, resolver, valueIn, parseColor } from "../scripts/build.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// The card tones of a marketing page (cocoa, copper, sand, olive) and the strong band behind its hero.
// See docs/tones.md. A page shows the four cards side by side, so they must stay four colours in light
// and in dark, and every text, icon and control on them keeps its contrast in every mode.
const src = load();
const resolve = resolver(src.tokens);
const byKey = new Map(src.tokens.map((t) => [t.path.join("."), t]));
const MODES = { light: null, dark: ["dark"], increased: ["increased"], "increased-dark": ["increased-dark", "dark"] };

function rgb(key, mode) {
  const t = byKey.get(key);
  assert.ok(t, `${key} is not a token`);
  return parseColor(resolve(valueIn(t, MODES[mode]), MODES[mode])).slice(0, 3);
}
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r / 255) + 0.7152 * lin(g / 255) + 0.0722 * lin(b / 255);
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
// OKLab, times 100, for "are these two colours told apart".
const oklab = ([r, g, b]) => {
  const L = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const [R, G, B] = [L(r), L(g), L(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const distance = (a, b) => 100 * Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]));

const CARDS = ["cocoa", "copper", "sand", "olive"];
const CARD_SLOTS = ["fill", "on-fill", "muted", "edge", "disc", "on-disc", "outline"];
const BAND_SLOTS = ["fill", "on-fill", "muted", "edge", "action", "on-action"];

test("every card tone and the strong band have all their slots", () => {
  const missing = [];
  for (const tone of CARDS) for (const slot of CARD_SLOTS) if (!byKey.has(`tone.${tone}.${slot}`)) missing.push(`tone.${tone}.${slot}`);
  for (const slot of BAND_SLOTS) if (!byKey.has(`tone.band-strong.${slot}`)) missing.push(`tone.band-strong.${slot}`);
  assert.deepEqual(missing, []);
});

test("text, icons and control edges on a card tone keep their contrast in every mode", () => {
  const low = [];
  for (const mode of Object.keys(MODES)) {
    for (const tone of CARDS) {
      const k = (slot) => `tone.${tone}.${slot}`;
      for (const [fg, bg, min] of [["on-fill", "fill", 4.5], ["muted", "fill", 4.5], ["edge", "fill", 3], ["on-disc", "disc", 3]]) {
        const r = ratio(rgb(k(fg), mode), rgb(k(bg), mode));
        if (r < min) low.push(`${k(fg)} on ${k(bg)} [${mode}]: ${r.toFixed(2)} < ${min}`);
      }
    }
  }
  assert.deepEqual(low, []);
});

// OKLab distance times 100. 8 is the floor docs/categories.md uses for colours told apart at a glance, and it holds for
// every pair of card tones, the two dark grounds (cocoa and olive) included.
const FLOOR = 8;

test("the four card tones are four colours in light and four in dark", () => {
  const close = [];
  for (const mode of ["light", "dark"]) {
    for (let i = 0; i < CARDS.length; i++) {
      for (let j = i + 1; j < CARDS.length; j++) {
        const d = distance(rgb(`tone.${CARDS[i]}.fill`, mode), rgb(`tone.${CARDS[j]}.fill`, mode));
        if (d < FLOOR) close.push(`${CARDS[i]} and ${CARDS[j]} [${mode}]: ${d.toFixed(1)}`);
      }
    }
  }
  assert.deepEqual(close, []);
});

// docs/tones.md warns which tones share a fill, so a page does not put them side by side. The rule has the form
// "In light: `a`, `b` and `c`; `d` and `e`. In dark: ...": one group per fill, groups split by semicolons. Every pair of
// tones whose fills are the same colour in a theme must sit in one group of that theme, and every group must be such tones.
test("the shared-fill rule in docs/tones.md names exactly the tones that share a fill, per theme", () => {
  const line = readFileSync(join(ROOT, "docs/tones.md"), "utf8").split("\n").find((l) => l.startsWith("- Some tones share a fill"));
  assert.ok(line, "docs/tones.md has a rule that starts with \"Some tones share a fill\"");
  const tones = [...new Set(src.tokens.filter((t) => t.path[0] === "tone" && t.path[2] === "fill").map((t) => t.path[1]))];
  const fill = (tone, mode) => rgb(`tone.${tone}.fill`, mode).join();
  const problems = [];
  for (const [mode, label] of [["light", "In light:"], ["dark", "In dark:"]]) {
    const at = line.indexOf(label);
    assert.ok(at >= 0, `the rule has a part "${label}"`);
    const part = line.slice(at + label.length).split(/\.(\s|$)/)[0];
    const groups = part.split(";").map((g) => [...g.matchAll(/`([a-z-]+)`/g)].map((m) => m[1]));
    for (const g of groups) if (new Set(g.map((t) => fill(t, mode))).size !== 1) problems.push(`[${mode}] ${g.join(", ")} do not share a fill`);
    for (let i = 0; i < tones.length; i++) {
      for (let j = i + 1; j < tones.length; j++) {
        const [a, b] = [tones[i], tones[j]];
        if (fill(a, mode) === fill(b, mode) && !groups.some((g) => g.includes(a) && g.includes(b))) problems.push(`[${mode}] ${a} and ${b} share a fill and are not named together`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

test("a card that is close to the page carries an outline that shows", () => {
  const flat = [];
  for (const mode of ["light", "dark"]) {
    const page = rgb("surface.page", mode);
    for (const tone of CARDS) {
      const fill = ratio(rgb(`tone.${tone}.fill`, mode), page);
      const outline = ratio(rgb(`tone.${tone}.outline`, mode), page);
      if (fill < 1.3 && outline < 1.2) flat.push(`tone.${tone} [${mode}]: fill ${fill.toFixed(2)}, outline ${outline.toFixed(2)}`);
    }
  }
  assert.deepEqual(flat, []);
});

test("the strong band stays warm in light, unlike surface.brand", () => {
  const chroma = (c) => { const [, a, b] = oklab(c); return Math.hypot(a, b); };
  assert.ok(chroma(rgb("tone.band-strong.fill", "light")) >= 0.05, "band-strong fill in light has OKLab chroma 0.05 or more");
  assert.ok(distance(rgb("tone.band-strong.fill", "light"), rgb("surface.brand", "light")) >= 8, "band-strong differs from surface.brand in light");
});

test("text and buttons on the strong band keep their contrast in every mode", () => {
  const low = [];
  for (const mode of Object.keys(MODES)) {
    const k = (slot) => `tone.band-strong.${slot}`;
    for (const [fg, bg, min] of [["on-fill", "fill", 4.5], ["muted", "fill", 4.5], ["action", "fill", 3], ["edge", "fill", 3], ["on-action", "action", 4.5]]) {
      const r = ratio(rgb(k(fg), mode), rgb(k(bg), mode));
      if (r < min) low.push(`${k(fg)} on ${k(bg)} [${mode}]: ${r.toFixed(2)} < ${min}`);
    }
  }
  assert.deepEqual(low, []);
});

test("with Increase contrast every card outline is a 3:1 edge against the page", () => {
  const low = [];
  for (const mode of ["increased", "increased-dark"]) {
    const page = rgb("surface.page", mode);
    for (const tone of CARDS) {
      const r = ratio(rgb(`tone.${tone}.outline`, mode), page);
      if (r < 3) low.push(`tone.${tone}.outline on surface.page [${mode}]: ${r.toFixed(2)} < 3`);
    }
  }
  assert.deepEqual(low, []);
});
