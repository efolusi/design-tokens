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

test("the nine categories are nine different colours in each theme", () => {
  for (const mode of Object.keys(MODES)) {
    const seen = new Set(CATEGORIES.map((k) => rgba(k, mode).slice(0, 3).join(",")));
    assert.equal(seen.size, 9, `${mode}: two categories share a colour`);
  }
});

test("no category sits within 15 degrees of the copper accent hue, so a kind is never read as the accent", () => {
  // OKLCH hue of a colour (degrees). The accent is copper, hue 52; the two kinds that used to sit at 35 and 71 now sit at 225 and 105.
  const hue = ([r, g, b]) => {
    const l = [r, g, b].map((c) => lin(c / 255));
    const L = Math.cbrt(0.4122214708 * l[0] + 0.5363325363 * l[1] + 0.0514459929 * l[2]);
    const M = Math.cbrt(0.2119034982 * l[0] + 0.6806995451 * l[1] + 0.1073969566 * l[2]);
    const S = Math.cbrt(0.0883024619 * l[0] + 0.2817188376 * l[1] + 0.6299787005 * l[2]);
    const a = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S;
    const bb = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S;
    return ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
  };
  const copper = hue(rgba("accent._", "light"));
  const near = [];
  for (const mode of Object.keys(MODES)) {
    for (const key of CATEGORIES) {
      const c = rgba(key, mode);
      const chroma = Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3));
      if (chroma < 40) continue; // the neutral grey has no hue to confuse
      const d = Math.abs(((hue(c) - copper + 540) % 360) - 180);
      if (d < 15) near.push(`${key} [${mode}] is ${d.toFixed(0)} degrees from copper`);
    }
  }
  assert.deepEqual(near, []);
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

test("the terminal cursor holds 3:1 on terminal.bg and terminal.fg 7:1 on the selection", () => {
  for (const mode of Object.keys(MODES)) {
    const bg = rgba("terminal.bg", mode);
    assert.ok(ratio(rgba("terminal.cursor", mode), bg) >= 3, `cursor [${mode}]`);
    const sel = rgba("terminal.selection", mode);
    const selected = over(sel, bg, sel[3]);
    assert.ok(ratio(rgba("terminal.fg", mode), selected) >= 7, `fg on selection [${mode}]`);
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
