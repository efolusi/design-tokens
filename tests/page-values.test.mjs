import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, buildCss, buildJs, buildSwift } from "../scripts/build.mjs";

// The four values the approved product pages use and the tokens lacked (v0.17.0): the badge's inline padding and icon
// gap, the corner and the glyph of the icon disc on a feature card, and the press scale of a page button. The expected
// values are the measured ones of the approved pages, written out here, not read from tokens.json.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = load();
const byKey = new Map(src.tokens.map((t) => [t.path.join("."), t]));
const value = (key) => {
  const t = byKey.get(key);
  assert.ok(t, `${key} is not a token`);
  return String(t.value);
};
const px = (key) => {
  const m = value(key).match(/^(\d+(?:\.\d+)?)px$/);
  assert.ok(m, `${key} is not a px length: ${value(key)}`);
  return Number(m[1]);
};
const css = buildCss(src), js = buildJs(src), swift = buildSwift(src);

const PAGE_LENGTHS = [
  // token, value, CSS name, Swift name
  ["space.1-5", "6px", "--space-1-5", "space15"],
  ["space.2-5", "10px", "--space-2-5", "space25"],
  ["radius.disc", "14px", "--radius-disc", "radiusDisc"],
  ["icon.disc", "22px", "--icon-disc", "iconDisc"],
];

test("the page lengths have the approved values, in the CSS, the JS and Swift", () => {
  for (const [key, want, cssVar, swiftConst] of PAGE_LENGTHS) {
    assert.equal(value(key), want, key);
    assert.match(css, new RegExp(`${cssVar}: ${want};`), cssVar);
    assert.match(js, new RegExp(`"${cssVar.slice(2)}": "${want}"`), `${cssVar} in tokens.js`);
    assert.match(swift, new RegExp(`static let ${swiftConst}: Double = ${parseFloat(want)}\\.0\\b`), swiftConst);
  }
});

test("the half steps of space sit between their whole steps, as space.0-5 does", () => {
  const order = ["space.0-5", "space.1", "space.1-5", "space.2", "space.2-5", "space.3"].map(px);
  assert.deepEqual(order, [2, 4, 6, 8, 10, 12]);
});

test("the disc corner sits between radius.md-minus and radius.md, and the disc glyph between icon.lg and icon.xl", () => {
  assert.ok(px("radius.md-minus") < px("radius.disc") && px("radius.disc") < px("radius.md"));
  assert.ok(px("icon.lg") < px("icon.disc") && px("icon.disc") < px("icon.xl"));
});

test("the disc glyph and corner fit the 48 px disc they are made for", () => {
  // The disc is space.12. The glyph leaves at least 12 px of disc on each side, and the corner is under a third of the side.
  const side = px("space.12");
  assert.equal(side, 48);
  assert.ok((side - px("icon.disc")) / 2 >= 12);
  assert.ok(px("radius.disc") * 3 < side);
});

test("a page button presses to 0.96; motion.press stays 0.98 for every other control", () => {
  assert.equal(value("motion.press-page"), "0.96");
  assert.equal(value("motion.press"), "0.98");
  assert.equal(byKey.get("motion.press-page").webOnly, true, "web only, like motion.press");
  assert.match(css, /--motion-press-page: 0\.96;/);
  assert.match(css, /--motion-press: 0\.98;/);
  assert.match(js, /"motion-press-page": 0\.96\b/, "a number in the JS, not a string");
  assert.doesNotMatch(swift, /motionPressPage/);
});

test("the page press scale does not change under reduced motion: it is brief feedback, not travel", () => {
  assert.deepEqual(byKey.get("motion.press-page").modes, {});
});

test("each new token says what it is for", () => {
  for (const key of [...PAGE_LENGTHS.map(([k]) => k), "motion.press-page"]) {
    const text = String(byKey.get(key).description ?? "");
    assert.ok(text.split(/\s+/).length >= 6, `${key}: ${text}`);
  }
});

test("docs/motion.md and docs/consumers.md name the page press scale", () => {
  const motion = readFileSync(join(ROOT, "docs/motion.md"), "utf8");
  assert.match(motion, /`motion\.press-page` \(0\.96\)/);
  const consumers = readFileSync(join(ROOT, "docs/consumers.md"), "utf8");
  assert.match(consumers, /`motion\.press-page`/);
});
