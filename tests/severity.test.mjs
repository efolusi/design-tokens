import { test } from "node:test";
import assert from "node:assert/strict";
import { load, resolver, valueIn, parseColor } from "../scripts/build.mjs";
import { distance } from "./cvd.mjs";

// The six severity levels (docs/severity.md): a mark (solid) and a chip (bg with text), in light, dark and both
// Increase contrast modes. Each gate below is the one the palette was tuned against.
const src = load();
const MODES = { light: null, dark: ["dark"], increased: ["increased"], "increased-dark": ["increased-dark", "dark"] };
const BASE = { increased: "light", "increased-dark": "dark" };
const LEVELS = ["critical", "high", "medium", "low", "info", "unrated"];
const PARTS = ["solid", "bg", "text"];
const GROUNDS = ["surface.page", "surface.card", "surface.sunken"];
// The Efolusi copper, an olive and a teal from the category palette, and a vivid blue: the sample accents of
// tests/accent-family.test.mjs.
const ACCENTS = { copper: "#CD8F69", olive: "#928409", teal: "#0B83A7", blue: "#0055FF" };

// Resolve a token in a mode, optionally as if the site had set --accent to `accent`.
const reader = (accent) => {
  const tokens = accent ? src.tokens.map((t) => (t.path.join(".") === "accent._" ? { ...t, value: accent, modes: {} } : t)) : src.tokens;
  const resolve = resolver(tokens);
  const map = new Map(tokens.map((t) => [t.path.join("."), t]));
  return (key, mode) => {
    const t = map.get(key);
    assert.ok(t, `${key} is not a token`);
    return parseColor(resolve(valueIn(t, MODES[mode]), MODES[mode])).slice(0, 3);
  };
};
const rgb = reader();
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r / 255) + 0.7152 * lin(g / 255) + 0.0722 * lin(b / 255);
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const increased = (mode) => mode in BASE;

test("every severity level has solid, bg and text, all colours", () => {
  for (const l of LEVELS) {
    for (const p of PARTS) {
      const t = src.tokens.find((x) => x.path.join(".") === `severity.${l}.${p}`);
      assert.ok(t, `severity.${l}.${p} is missing`);
      assert.equal(t.type, "color", `severity.${l}.${p}`);
    }
  }
});

test("a severity solid holds 3:1 on the page, card and sunken grounds; 4.5:1 in Increase contrast, never below its base mode", () => {
  const low = [];
  for (const mode of Object.keys(MODES)) {
    for (const l of LEVELS) {
      for (const g of GROUNDS) {
        const r = ratio(rgb(`severity.${l}.solid`, mode), rgb(g, mode));
        const need = increased(mode) ? 4.5 : 3;
        if (r < need) low.push(`severity.${l}.solid on ${g} [${mode}]: ${r.toFixed(2)} < ${need}`);
        if (increased(mode)) {
          const base = ratio(rgb(`severity.${l}.solid`, BASE[mode]), rgb(g, BASE[mode]));
          if (r < base) low.push(`severity.${l}.solid on ${g} [${mode}]: ${r.toFixed(2)} below ${BASE[mode]} ${base.toFixed(2)}`);
        }
      }
    }
  }
  assert.deepEqual(low, []);
});

test("chip text holds 4.5:1 on its bg and on the card; 7:1 in Increase contrast", () => {
  const low = [];
  for (const mode of Object.keys(MODES)) {
    const need = increased(mode) ? 7 : 4.5;
    for (const l of LEVELS) {
      for (const ground of [`severity.${l}.bg`, "surface.card"]) {
        const r = ratio(rgb(`severity.${l}.text`, mode), rgb(ground, mode));
        if (r < need) low.push(`severity.${l}.text on ${ground} [${mode}]: ${r.toFixed(2)} < ${need}`);
      }
    }
  }
  assert.deepEqual(low, []);
});

test("the six solids are told apart: 8 in normal vision, 4 under protan, deutan and tritan simulation", () => {
  const NEED = { normal: 8, protan: 4, deutan: 4, tritan: 4 };
  const close = [];
  for (const mode of Object.keys(MODES)) {
    for (const [kind, need] of Object.entries(NEED)) {
      for (let i = 0; i < LEVELS.length; i++) {
        for (let j = i + 1; j < LEVELS.length; j++) {
          const d = distance(rgb(`severity.${LEVELS[i]}.solid`, mode), rgb(`severity.${LEVELS[j]}.solid`, mode), kind);
          if (d < need) close.push(`${LEVELS[i]}/${LEVELS[j]} [${mode}, ${kind}]: ${d.toFixed(1)} < ${need}`);
        }
      }
    }
  }
  assert.deepEqual(close, []);
});

test("a chip bg never reads as a selection tint: 4 from accent.subtle for every sample accent", () => {
  const close = [];
  for (const [name, accent] of Object.entries(ACCENTS)) {
    const read = reader(accent);
    for (const mode of Object.keys(MODES)) {
      const tint = read("accent.subtle", mode);
      for (const l of LEVELS) {
        const d = distance(read(`severity.${l}.bg`, mode), tint, "normal");
        if (d < 4) close.push(`severity.${l}.bg ~ ${name} accent.subtle [${mode}]: ${d.toFixed(1)} < 4`);
      }
    }
  }
  assert.deepEqual(close, []);
});
