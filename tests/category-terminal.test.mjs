import { test } from "node:test";
import assert from "node:assert/strict";
import { load, resolver, valueIn, parseColor } from "../scripts/build.mjs";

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

// Distance between two colours: OKLab, times 100. Under three kinds of colour-vision deficiency the colours are simulated first (Machado 2009,
// full severity, applied in linear light), so two categories that a person with protan, deutan or tritan vision cannot tell apart fail here.
const unlin = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055);
const CVD = {
  normal: null,
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const simulate = (c, kind) => {
  const M = CVD[kind];
  if (!M) return c.slice(0, 3);
  const v = c.slice(0, 3).map((x) => lin(x / 255));
  return M.map((row) => Math.min(255, Math.max(0, unlin(row[0] * v[0] + row[1] * v[1] + row[2] * v[2]))));
};
const oklab = (c) => {
  const [R, G, B] = c.map((x) => lin(x / 255));
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const distance = (a, b, kind) => {
  const x = oklab(simulate(a, kind)), y = oklab(simulate(b, kind));
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};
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
