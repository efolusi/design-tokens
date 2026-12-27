import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, resolver, valueIn, parseColor } from "../scripts/build.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// The surfaces of a product landing page that sit beside the card tones: the stage behind the hero illustration
// (surface.stage), the dark band that holds a panel of apps or plans (tone.band-dark), and the colours an isometric
// illustration is drawn with (illustration.*). See docs/tones.md and docs/illustration.md.
const src = load();
const resolve = resolver(src.tokens);
const byKey = new Map(src.tokens.map((t) => [t.path.join("."), t]));
const MODES = { light: null, dark: ["dark"], increased: ["increased"], "increased-dark": ["increased-dark", "dark"] };

function rgb(key, mode) {
  const t = byKey.get(key);
  assert.ok(t, `${key} is not a token`);
  return parseColor(resolve(valueIn(t, MODES[mode]), MODES[mode])).slice(0, 3);
}
const hex = (key, mode) => `#${rgb(key, mode).map((c) => c.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r / 255) + 0.7152 * lin(g / 255) + 0.0722 * lin(b / 255);
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const oklab = ([r, g, b]) => {
  const L = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const [R, G, B] = [L(r), L(g), L(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const distance = (a, b) => 100 * Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]));

const BAND_SLOTS = ["fill", "on-fill", "muted", "edge", "action", "on-action"];
const FACES = ["face-top", "face-left", "face-right"];
const ACCENT_FACES = ["accent-top", "accent-left", "accent-right"];

// The values of the approved page design, light and dark. Written by hand from that design, not read from tokens.json.
const APPROVED = {
  "surface.stage": ["#F4E9D2", "#2A1D15"],
  "tone.band-dark.fill": ["#3A2418", "#2A1A12"],
  "tone.band-dark.on-fill": ["#F4E9D2", "#F4E9D2"],
  "tone.band-dark.muted": ["#DBA582", "#DBA582"],
  "tone.band-dark.edge": ["#DBA582", "#DBA582"],
  "tone.band-dark.action": ["#F4E9D2", "#F4E9D2"],
  "tone.band-dark.on-action": ["#3A2418", "#3A2418"],
  "illustration.ink": ["#1E1A14", "#F3EFE7"],
  "illustration.face-top": ["#FFFFFF", "#26201B"],
  "illustration.face-left": ["#EDE9E1", "#3A322A"],
  "illustration.face-right": ["#D5CFC0", "#453C31"],
  "illustration.accent-top": ["#E7B496", "#E7B496"],
  "illustration.accent-left": ["#CD8F69", "#CD8F69"],
  "illustration.accent-right": ["#7A4E2B", "#7A4E2B"],
};

test("the stage, the dark band and the illustration palette have every slot", () => {
  const want = ["surface.stage", ...BAND_SLOTS.map((s) => `tone.band-dark.${s}`), "illustration.ink", ...[...FACES, ...ACCENT_FACES].map((f) => `illustration.${f}`)];
  assert.deepEqual(want.filter((k) => !byKey.has(k)), []);
});

test("every new token has the value of the approved design, light and dark", () => {
  const wrong = [];
  for (const [key, [light, dark]] of Object.entries(APPROVED)) {
    if (!byKey.has(key)) { wrong.push(`${key}: missing`); continue; }
    if (hex(key, "light") !== light) wrong.push(`${key} [light]: ${hex(key, "light")}, approved ${light}`);
    if (hex(key, "dark") !== dark) wrong.push(`${key} [dark]: ${hex(key, "dark")}, approved ${dark}`);
  }
  assert.deepEqual(wrong, []);
});

test("text, buttons and control edges on the dark band keep their contrast in every mode", () => {
  const low = [];
  for (const mode of Object.keys(MODES)) {
    const k = (slot) => `tone.band-dark.${slot}`;
    for (const [fg, bg, min] of [["on-fill", "fill", 4.5], ["muted", "fill", 4.5], ["action", "fill", 3], ["edge", "fill", 3], ["on-action", "action", 4.5]]) {
      const r = ratio(rgb(k(fg), mode), rgb(k(bg), mode));
      if (r < min) low.push(`${k(fg)} on ${k(bg)} [${mode}]: ${r.toFixed(2)} < ${min}`);
    }
  }
  assert.deepEqual(low, []);
});

// The focus ring is two rings: focus.ring-offset (2px) inside focus.ring-color (2px). On the dark band in light the ring
// colour is close to the band, so the offset carries the edge; in dark the offset is close to the band and the ring carries
// it. Either way one ring stands 3:1 off the band, and the ring stands 3:1 off its offset.
test("a focused control on the dark band shows a ring at 3:1 in every mode", () => {
  const low = [];
  for (const mode of Object.keys(MODES)) {
    const band = rgb("tone.band-dark.fill", mode), ring = rgb("focus.ring-color", mode), offset = rgb("focus.ring-offset", mode);
    const outer = Math.max(ratio(ring, band), ratio(offset, band));
    if (outer < 3) low.push(`focus ring on tone.band-dark.fill [${mode}]: ${outer.toFixed(2)} < 3`);
    if (ratio(ring, offset) < 3) low.push(`focus.ring-color on focus.ring-offset [${mode}]: ${ratio(ring, offset).toFixed(2)} < 3`);
  }
  assert.deepEqual(low, []);
});

test("text, links and the focus ring on the stage keep their contrast in every mode", () => {
  const low = [];
  for (const mode of Object.keys(MODES)) {
    const stage = rgb("surface.stage", mode);
    for (const [fg, min] of [["text.primary", 4.5], ["text.secondary", 4.5], ["text.muted", 4.5], ["text.link", 4.5], ["focus.ring-color", 3]]) {
      const r = ratio(rgb(fg, mode), stage);
      if (r < min) low.push(`${fg} on surface.stage [${mode}]: ${r.toFixed(2)} < ${min}`);
    }
  }
  assert.deepEqual(low, []);
});

// The ink draws every edge of a drawing. It holds 3:1 against each plain face, and against the two grounds a drawing sits
// on (the stage and a card), so the outline of every object, accent objects too, stands off its ground.
test("the illustration ink stands 3:1 off each plain face and off the stage and the card, in every mode", () => {
  const low = [];
  for (const mode of Object.keys(MODES)) {
    const ink = rgb("illustration.ink", mode);
    for (const bg of [...FACES.map((f) => `illustration.${f}`), "surface.stage", "surface.card"]) {
      const r = ratio(ink, rgb(bg, mode));
      if (r < 3) low.push(`illustration.ink on ${bg} [${mode}]: ${r.toFixed(2)} < 3`);
    }
  }
  assert.deepEqual(low, []);
});

// The dark band is the cocoa card's fill in light and 5 apart from it in dark: closer than the 8 at which two colours
// are told apart. docs/tones.md has a rule that starts with "The dark band" and names, in backticks, every card tone
// that is closer than 8 to it in light or in dark, so a page never puts such a card on the band or beside it.
test("the dark band is 8 apart from every card tone, or docs/tones.md says not to put that card beside it", () => {
  const line = readFileSync(join(ROOT, "docs/tones.md"), "utf8").split("\n").find((l) => l.startsWith("- The dark band"));
  assert.ok(line, "docs/tones.md has a rule that starts with \"The dark band\"");
  const named = new Set([...line.matchAll(/`([a-z-]+)`/g)].map((m) => m[1]).filter((t) => t !== "band-dark"));
  const close = new Set();
  for (const mode of ["light", "dark"]) {
    for (const tone of ["cocoa", "copper", "sand", "olive"]) {
      if (distance(rgb("tone.band-dark.fill", mode), rgb(`tone.${tone}.fill`, mode)) < 8) close.add(tone);
    }
  }
  assert.deepEqual([...named].sort(), [...close].sort());
});
