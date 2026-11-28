import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, cssName, swiftName, swiftKind, resolver, valueIn } from "../scripts/build.mjs";

// DT27: the tables in docs/consumers.md and docs/sizes.md are derived from the tokens, so a rename or a new value that the docs
// do not follow fails here.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const { tokens } = load();
const resolve = resolver(tokens);
const byPath = new Map(tokens.map((t) => [t.path.join("."), t]));
const bare = (cell) => cell.replace(/`/g, "").trim();

// Cells of the table rows under `## heading` (or `### heading`), header and divider rows left out.
function tableRows(md, heading) {
  const start = md.search(new RegExp(`^#{2,3} ${heading}$`, "m"));
  assert.ok(start >= 0, `a "${heading}" section`);
  const rest = md.slice(start).split("\n").slice(1);
  const end = rest.findIndex((l) => /^#{1,3} /.test(l));
  const lines = (end < 0 ? rest : rest.slice(0, end)).filter((l) => l.startsWith("|"));
  return lines.slice(2).map((l) => l.split("|").slice(1, -1).map(bare));
}

function nameProblems(rows) {
  const out = [];
  for (const [path, css, swift] of rows) {
    const t = byPath.get(path);
    if (!t) out.push(`${path}: no such token`);
    else {
      if (css !== `--${cssName(t.path)}`) out.push(`${path}: CSS is --${cssName(t.path)}, the doc says ${css}`);
      const want = `GlamorTokens.${swiftKind(t)}.${swiftName(t.path)}`;
      if (swift !== want) out.push(`${path}: Swift is ${want}, the doc says ${swift}`);
    }
  }
  return out;
}

const sizeValue = (name, mode) => {
  const t = byPath.get(name);
  return t ? resolve(valueIn(t, mode), mode) : `no token ${name}`;
};

function fontProblems(rows) {
  return rows.flatMap(([name, value]) => (sizeValue(name, null) === value ? [] : [`${name}: ${sizeValue(name, null)}, the doc says ${value}`]));
}

function controlProblems(rows) {
  const out = [];
  for (const [name, normal, compact, coarse] of rows) {
    if (sizeValue(name, null) !== normal) out.push(`${name}: default is ${sizeValue(name, null)}, the doc says ${normal}`);
    if (sizeValue(name, ["compact"]) !== compact) out.push(`${name}: compact is ${sizeValue(name, ["compact"])}, the doc says ${compact}`);
    const own = byPath.get(name)?.modes.coarse;
    const docCoarse = coarse === "none" ? undefined : `{${coarse}}`;
    if (own !== docCoarse) out.push(`${name}: coarse is ${own ?? "none"}, the doc says ${coarse}`);
  }
  return out;
}

const names = tableRows(read("docs/consumers.md"), "Names");
const fonts = tableRows(read("docs/sizes.md"), "Font sizes");
const controls = tableRows(read("docs/sizes.md"), "Control heights");

test("the consumers.md names table gives the CSS and Swift name that build.mjs derives", () => {
  assert.ok(names.length >= 4);
  assert.deepEqual(nameProblems(names), []);
});

test("the sizes.md font table gives each token's value", () => {
  assert.ok(fonts.length >= 4);
  assert.deepEqual(fontProblems(fonts), []);
});

test("the sizes.md control table gives each token's default, compact and coarse value", () => {
  assert.ok(controls.length >= 7);
  assert.deepEqual(controlProblems(controls), []);
});

test("sizes.md lists every control.h step", () => {
  const listed = controls.map(([n]) => n);
  const all = tokens.map((t) => t.path.join(".")).filter((n) => n.startsWith("control.h-"));
  assert.deepEqual(listed.sort(), all.sort());
});

test("every text or control token that sizes.md names in backticks exists", () => {
  const named = [...read("docs/sizes.md").matchAll(/`((?:text|control)\.[\w.-]+)`/g)].map((m) => m[1]);
  assert.ok(named.length > 0);
  for (const name of named) assert.ok(byPath.has(name), `${name} is not a token`);
});

test("the checks report a renamed token, a wrong name and a wrong value", () => {
  assert.deepEqual(nameProblems([["text.gone", "--text-gone", "GlamorTokens.Color.textGone"]]), ["text.gone: no such token"]);
  assert.deepEqual(nameProblems([["control.h-sm", "--control-h-sm", "GlamorTokens.Length.controlHSM"]]), ["control.h-sm: Swift is GlamorTokens.Length.controlHSm, the doc says GlamorTokens.Length.controlHSM"]);
  assert.deepEqual(fontProblems([["text.4xs", "8px"]]), ["text.4xs: 9px, the doc says 8px"]);
  assert.deepEqual(controlProblems([["control.h-xl", "52px", "46px", "tap.min"]]), ["control.h-xl: coarse is none, the doc says tap.min"]);
});
