import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, cssFile, cssName, swiftName } from "../scripts/build.mjs";

// DT34: the viewport widths as tokens. CSS cannot read a custom property inside a media query, so the width stays a
// literal in a stylesheet: `min-width: W`, and `max-width: W - 1` for the width just below it. The tokens are for
// docs, scripts and Swift; this test is the check that a literal width in the generated CSS is on the scale.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const src = load();
const byPath = new Map(src.tokens.map((t) => [t.path.join("."), t]));

const STEPS = { xs: 480, sm: 640, md: 768, lg: 1024 };

test("the breakpoint group has xs 480, sm 640, md 768 and lg 1024 as dimensions", () => {
  const found = src.tokens.filter((t) => t.path[0] === "breakpoint");
  assert.deepEqual(found.map((t) => t.path.join(".")), Object.keys(STEPS).map((s) => `breakpoint.${s}`));
  for (const [step, width] of Object.entries(STEPS)) {
    const t = byPath.get(`breakpoint.${step}`);
    assert.equal(t.type, "dimension", step);
    assert.equal(t.value, `${width}px`, step);
    assert.deepEqual(t.modes, {}, `${step} has the same width in every mode`);
  }
});

test("every breakpoint says where it sits and what switches there", () => {
  const raw = JSON.parse(read("tokens.json")).breakpoint;
  for (const step of Object.keys(STEPS)) assert.match(raw[step].$description ?? "", /\S{3,}/, `breakpoint.${step} has a $description`);
});

test("the widths are exported: spacing.css, tokens.css, tokens.js and Swift Length", async () => {
  const spacing = read("tokens/web/spacing.css");
  const all = read("tokens/web/tokens.css");
  const swift = read("tokens/native/GlamorTokens.swift");
  const { tokens } = await import("../tokens/web/tokens.js");
  assert.equal(cssFile(byPath.get("breakpoint.md")), "spacing");
  for (const [step, width] of Object.entries(STEPS)) {
    const t = byPath.get(`breakpoint.${step}`);
    assert.equal(`--${cssName(t.path)}`, `--breakpoint-${step}`);
    assert.match(spacing, new RegExp(`--breakpoint-${step}: ${width}px;`), `spacing.css ${step}`);
    assert.match(all, new RegExp(`--breakpoint-${step}: ${width}px;`), `tokens.css ${step}`);
    assert.equal(tokens[`breakpoint-${step}`], `${width}px`, `tokens.js ${step}`);
    assert.match(swift, new RegExp(`static let ${swiftName(t.path)}: Double = ${width}\\.0\\b`), `Swift ${step}`);
  }
  assert.equal(swiftName(["breakpoint", "xs"]), "breakpointXs");
});

// Every viewport width in a media condition, with how it is written.
function viewportWidths(text) {
  return [...text.matchAll(/\(\s*(min|max)-width\s*:\s*([\d.]+)(px|em|rem)\s*\)/g)].map((m) => ({
    written: `${m[1]}-width: ${m[2]}${m[3]}`,
    width: m[3] === "px" ? Number(m[2]) : Number(m[2]) * 16,
    max: m[1] === "max",
  }));
}
const steps = Object.values(STEPS);
const offScale = (text) => viewportWidths(text).filter((w) => !steps.includes(w.max ? w.width + 1 : w.width)).map((w) => w.written);

test("the width check finds an off-scale width and accepts the two spellings of a step", () => {
  assert.deepEqual(offScale("@media (min-width: 880px) { }"), ["min-width: 880px"], "880 is the 404 grid edge, not a step");
  assert.deepEqual(offScale("@media (max-width: 1023px) and (min-width: 768px) { }"), []);
  assert.deepEqual(offScale("@media (max-width: 1024px) { }"), ["max-width: 1024px"], "max-width: 1024 is one pixel too wide for the lg step");
  assert.deepEqual(offScale("@media (min-width: 48rem) { }"), [], "48rem is 768px");
  assert.deepEqual(offScale("@media (pointer: coarse) { }"), [], "a media condition that is not a width");
});

test("every width in the generated CSS and in the mode blocks of tokens.json is on the scale", () => {
  const files = readdirSync(join(ROOT, "tokens/web")).filter((f) => f.endsWith(".css"));
  assert.ok(files.length >= 5);
  for (const f of files) assert.deepEqual(offScale(read(`tokens/web/${f}`)), [], f);
  const modes = JSON.stringify(src.modeDefs);
  assert.deepEqual(offScale(modes), [], "tokens.json mode blocks");
});

test("docs/breakpoints.md lists the four steps with the width each token has", () => {
  const md = read("docs/breakpoints.md");
  const rows = md.split("\n").filter((l) => /^\| `breakpoint\./.test(l)).map((l) => l.split("|").slice(1, -1).map((c) => c.replace(/`/g, "").trim()));
  assert.deepEqual(rows.map((r) => [r[0], r[1]]), Object.entries(STEPS).map(([s, w]) => [`breakpoint.${s}`, `${w}px`]));
  assert.match(md, /min-width: 768px/);
  assert.match(md, /max-width: 767px/);
});
