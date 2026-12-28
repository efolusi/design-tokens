// The Jetpack Compose output, tokens/android/GlamorTokens.kt, holds the same values as the Swift output.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, buildKotlin, buildSwift, OUTPUTS } from "../scripts/build.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = load();
const kotlin = buildKotlin(src);
const swift = buildSwift(src);

// The body of `object <name> { ... }` in the Kotlin file, as name -> value text.
const kotlinObject = (name) => {
  const body = kotlin.match(new RegExp(`\\n    object ${name} \\{\\n([\\s\\S]*?)\\n    \\}`))?.[1];
  assert.ok(body, `object ${name} is in GlamorTokens.kt`);
  return new Map([...body.matchAll(/^        val (\w+) = (.+)$/gm)].map((m) => [m[1], m[2]]));
};
// The body of `public enum <name> { ... }` in the Swift file, as name -> value text.
const swiftEnum = (name) => {
  const body = swift.match(new RegExp(`public enum ${name} \\{\\n([\\s\\S]*?)\\n    \\}`))[1];
  return new Map([...body.matchAll(/public static let (\w+)(?:: Double)? = (.+)$/gm)].map((m) => [m[1], m[2]]));
};
// Swift RGBA(r, g, b, a) components 0...1 -> "AARRGGBB", the order Compose's Color(0xAARRGGBB) takes.
const argb = (rgba) => {
  const [r, g, b, a] = rgba.match(/RGBA\(([^)]+)\)/)[1].split(", ").map((x) => Math.round(Number(x) * 255));
  return [a, r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
};
const hexOf = (value) => value.match(/^Color\(0x([0-9A-F]{8})\)$/)?.[1];

test("GlamorTokens.kt is a build output and is committed", () => {
  assert.equal(OUTPUTS["tokens/android/GlamorTokens.kt"], buildKotlin);
  assert.equal(readFileSync(join(ROOT, "tokens/android/GlamorTokens.kt"), "utf8"), kotlin);
});

test("every Swift colour is in Kotlin, light and dark, with the same value", () => {
  const pairs = swiftEnum("Color");
  const light = kotlinObject("LightColors"), dark = kotlinObject("DarkColors");
  assert.ok(pairs.size > 100, "the Swift colours were read");
  assert.deepEqual([...light.keys()], [...pairs.keys()]);
  assert.deepEqual([...dark.keys()], [...pairs.keys()]);
  for (const [name, pair] of pairs) {
    const [, l, d] = pair.match(/light: (RGBA\([^)]+\)), dark: (RGBA\([^)]+\))/);
    assert.equal(hexOf(light.get(name)), argb(l), `${name} light`);
    assert.equal(hexOf(dark.get(name)), argb(d), `${name} dark`);
  }
});

test("the accent family holds the resolved copper, as in Swift", () => {
  const light = kotlinObject("LightColors"), dark = kotlinObject("DarkColors");
  for (const name of ["accentHover", "accentSubtle", "accentSubtleBorder", "focusRingColor", "illustrationAccentTop"]) {
    assert.match(light.get(name), /^Color\(0xFF[0-9A-F]{6}\)$/, name);
    assert.match(dark.get(name), /^Color\(0xFF[0-9A-F]{6}\)$/, name);
  }
  // Hand-checked: accent.subtle light is #F9E7D2 since v0.18.0 (CHANGELOG).
  assert.equal(light.get("accentSubtle"), "Color(0xFFF9E7D2)");
});

test("type scale in sp, spacing and radius in dp, same numbers as Swift", () => {
  const lengths = swiftEnum("Length");
  const groups = [["TypeScale", /^text/, "sp"], ["Spacing", /^space/, "dp"], ["Radius", /^radius/, "dp"]];
  for (const [object, prefix, unit] of groups) {
    const kt = kotlinObject(object);
    const want = [...lengths.keys()].filter((n) => prefix.test(n));
    assert.ok(want.length > 5, `${object}: Swift lengths found`);
    assert.deepEqual([...kt.keys()], want, object);
    for (const name of want) assert.equal(kt.get(name), `${Number(lengths.get(name))}.${unit}`, name);
  }
  assert.equal(kotlinObject("TypeScale").get("textMd"), "14.sp");
  assert.equal(kotlinObject("Spacing").get("space4"), "16.dp");
  assert.equal(kotlinObject("Radius").get("radiusMd"), "16.dp");
});

test("Kotlin file is Compose-only: a package, three imports, no web-only token", () => {
  assert.match(kotlin, /^\/\/ Generated from tokens\.json by scripts\/build\.mjs\. Do not edit\.\n/);
  assert.match(kotlin, /\npackage com\.efolusi\.glamor\.tokens\n/);
  assert.deepEqual([...kotlin.matchAll(/^import (.+)$/gm)].map((m) => m[1]),
    ["androidx.compose.ui.graphics.Color", "androidx.compose.ui.unit.dp", "androidx.compose.ui.unit.sp"]);
  assert.doesNotMatch(kotlin, /fontSans|shadowMd|motionPress/);
});
