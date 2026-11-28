import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// DT26: what a consumer imports must exist and ship. Every path in `exports` is a real file, and `files` (what npm packs) covers it.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));

const bare = (p) => p.replace(/^\.\//, "");
const listed = (target, files) => files.map(bare).some((f) => (f.endsWith("/") ? bare(target).startsWith(f) : bare(target) === f));

// One message per problem; an empty list means the map is sound.
function exportProblems(p, exists) {
  const out = [];
  for (const [key, target] of Object.entries(p.exports)) {
    if (!key.startsWith("./")) out.push(`${key}: subpath must start with ./`);
    if (typeof target !== "string" || !target.startsWith("./")) out.push(`${key}: target must be a string starting with ./`);
    else if (!exists(bare(target))) out.push(`${key}: ${target} does not exist`);
    else if (!listed(target, p.files)) out.push(`${key}: ${target} is not covered by files`);
  }
  for (const f of p.files) if (!exists(bare(f))) out.push(`files: ${f} does not exist`);
  return out;
}

const onDisk = (rel) => existsSync(join(ROOT, rel));

test("every path in exports exists and is covered by files", () => {
  assert.deepEqual(exportProblems(pkg, onDisk), []);
});

test("the export map is not empty", () => {
  assert.ok(Object.keys(pkg.exports).length > 0);
});

test("the check reports a missing target", () => {
  const problems = exportProblems(pkg, (rel) => rel !== "tokens/web/tokens.css");
  assert.deepEqual(problems, ["./tokens.css: ./tokens/web/tokens.css does not exist"]);
});

test("the check reports a target that files does not cover", () => {
  const problems = exportProblems({ ...pkg, files: ["tokens.json", "tokens/native/"] }, () => true);
  assert.equal(problems.length, 6);
  assert.ok(problems.every((m) => m.endsWith("is not covered by files")));
  assert.ok(problems.some((m) => m.startsWith("./tokens.css:")));
});

test("the check reports a files entry that does not exist", () => {
  const problems = exportProblems({ ...pkg, files: [...pkg.files, "tokens/gone/"] }, (rel) => rel !== "tokens/gone/");
  assert.deepEqual(problems, ["files: tokens/gone/ does not exist"]);
});
