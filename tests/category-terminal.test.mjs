import { test } from "node:test";
import assert from "node:assert/strict";
import { load, resolver, valueIn, parseColor } from "../scripts/build.mjs";
import { distance } from "./cvd.mjs";

// The categorical colours and the terminal colours keep their contrast on the grounds they sit on, in light and dark. A product that draws a kind
// as an icon glyph on a 12% tile (or prints with the sixteen terminal colours) can rely on these numbers.
const src = load();
const resolve = resolver(src.tokens);
const byKey = new Map(src.tokens.map((t) => [t.path.join("."), t]));
const MODES = { light: null, dark: ["dark"] };

function rgba(key, mode) {
  const t = byKey.get(key);
  assert.ok(t, `${key} is not a token`);
  return parseColor(resolve(valueIn(t, MODES[mode]), MODES[mode]));
}
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r / 255) + 0.7152 * lin(g / 255) + 0.0722 * lin(b / 255);
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const over = (fg, bg, alpha) => fg.slice(0, 3).map((c, i) => Math.round(c * alpha + bg[i] * (1 - alpha)));

// A pair of categories must differ by this much (OKLab x 100): in normal vision, and in each simulated deficiency.
const MIN_NORMAL = 8, MIN_DEFICIENT = 4;
const GROUNDS = ["surface.page", "surface.panel", "surface.card", "surface.card-hover", "surface.sunken", "surface.subtle"];
const CATEGORIES = Array.from({ length: 9 }, (_, i) => `category.${i + 1}`);
const ANSI = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"].flatMap((n) => [n, `bright-${n}`]);

test("a category colour holds 3:1 as a glyph on its 12% tile over every surface, in light and dark", () => {
  const low = [];
  for (const mode of Object.keys(MODES)) {
    for (const key of CATEGORIES) {
      const glyph = rgba(key, mode);
      for (const g of GROUNDS) {
        const ground = rgba(g, mode);
        const tile = over(glyph, ground, 0.12);
        const r = ratio(glyph, tile);
        if (r < 3) low.push(`${key} on its tile over ${g} [${mode}]: ${r.toFixed(2)}`);
      }
    }
  }
  assert.deepEqual(low, []);
});

// Normal vision needs more than a deficiency does, because a deficient view loses a whole axis of colour.
const NEED = { normal: MIN_NORMAL, protan: MIN_DEFICIENT, deutan: MIN_DEFICIENT, tritan: MIN_DEFICIENT };
const NOT_A_KIND = ["accent._", "accent.edge", "status.success.text", "status.success.solid", "status.warning.text", "status.warning.solid", "status.danger.text", "status.danger.solid"];

test("every pair of categories is told apart in normal vision and under protan, deutan and tritan, in light and dark", () => {
  const close = [];
  for (const mode of Object.keys(MODES)) {
    for (let i = 0; i < CATEGORIES.length; i++) {
      for (let j = i + 1; j < CATEGORIES.length; j++) {
        for (const [kind, need] of Object.entries(NEED)) {
          const d = distance(rgba(CATEGORIES[i], mode), rgba(CATEGORIES[j], mode), kind);
          if (d < need) close.push(`${CATEGORIES[i]} and ${CATEGORIES[j]} [${mode}, ${kind}]: ${d.toFixed(1)} (need ${need})`);
        }
      }
    }
  }
  assert.deepEqual(close, []);
});

test("no category is mistaken for the accent or for a status colour, in the same four views", () => {
  const close = [];
  for (const mode of Object.keys(MODES)) {
    for (const key of CATEGORIES) {
      for (const other of NOT_A_KIND) {
        for (const [kind, need] of Object.entries(NEED)) {
          const d = distance(rgba(key, mode), rgba(other, mode), kind);
          if (d < need) close.push(`${key} and ${other} [${mode}, ${kind}]: ${d.toFixed(1)} (need ${need})`);
        }
      }
    }
  }
  assert.deepEqual(close, []);
});

test("every terminal colour holds 4.5:1 on terminal.bg, in light and dark", () => {
  const low = [];
  for (const mode of Object.keys(MODES)) {
    const bg = rgba("terminal.bg", mode);
    for (const n of ["fg", "dim", ...ANSI]) {
      const r = ratio(rgba(`terminal.${n}`, mode), bg);
      if (r < 4.5) low.push(`terminal.${n} [${mode}]: ${r.toFixed(2)}`);
    }
  }
  assert.deepEqual(low, []);
});

test("the terminal cursor holds 3:1 on terminal.bg, terminal.fg 7:1 and every terminal colour 3:1 on the selection", () => {
  for (const mode of Object.keys(MODES)) {
    const bg = rgba("terminal.bg", mode);
    assert.ok(ratio(rgba("terminal.cursor", mode), bg) >= 3, `cursor [${mode}]`);
    const sel = rgba("terminal.selection", mode);
    const selected = over(sel, bg, sel[3]);
    assert.ok(ratio(rgba("terminal.fg", mode), selected) >= 7, `fg on selection [${mode}]`);
    for (const n of ["dim", ...ANSI]) assert.ok(ratio(rgba(`terminal.${n}`, mode), selected) >= 3, `terminal.${n} on selection [${mode}]: ${ratio(rgba(`terminal.${n}`, mode), selected).toFixed(2)}`);
  }
});

test("the two radii between the named ones keep the concentric rule: a card is its control plus a 4 inset", () => {
  const px = (k) => Number(String(byKey.get(k).value).replace("px", ""));
  assert.equal(px("radius.md-minus"), px("radius.sm-minus") + 4);
  assert.ok(px("radius.xs-plus") < px("radius.sm-minus") && px("radius.sm-minus") < px("radius.sm"));
  assert.ok(px("radius.sm") < px("radius.md-minus") && px("radius.md-minus") < px("radius.md"));
});

test("the folded rail is wider than the icon-only bar and narrower than the full sidebar", () => {
  const px = (k) => Number(String(byKey.get(k).value).replace("px", ""));
  assert.ok(px("sidebar.width-icon") < px("sidebar.width-rail") && px("sidebar.width-rail") < px("sidebar.width"));
});
