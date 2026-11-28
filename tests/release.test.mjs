import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// DT30: the package version is the top CHANGELOG heading, and every heading is `## vX.Y.Z - YYYY-MM-DD`.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");

const HEADING = /^## v(\d+\.\d+\.\d+) - \d{4}-\d{2}-\d{2}$/;
const headings = (log) => log.split("\n").filter((l) => l.startsWith("## "));

// One message per problem; an empty list means the release is consistent.
function releaseProblems(version, log) {
  const all = headings(log);
  const out = all.filter((h) => !HEADING.test(h)).map((h) => `heading is not "## vX.Y.Z - YYYY-MM-DD": ${h}`);
  const top = all[0]?.match(HEADING)?.[1];
  if (top !== version) out.push(`package.json is ${version}, the top CHANGELOG heading is ${top}`);
  return out;
}

test("the package version equals the top CHANGELOG heading and every heading has the agreed form", () => {
  assert.deepEqual(releaseProblems(JSON.parse(read("package.json")).version, read("CHANGELOG.md")), []);
});

test("the check reports a package version that is not the top heading", () => {
  const log = "# Changelog\n\n## v0.11.0 - 2026-12-01\n\n- x\n\n## v0.10.0 - 2026-11-28\n";
  assert.deepEqual(releaseProblems("0.10.0", log), ["package.json is 0.10.0, the top CHANGELOG heading is 0.11.0"]);
  assert.deepEqual(releaseProblems("0.11.0", log), []);
});

test("the check reports a heading without the v, the hyphen or an ISO date", () => {
  for (const bad of ["## 0.11.0 - 2026-12-01", "## v0.11.0 : 2026-12-01", "## v0.11.0 - 1 Dec 2026", "## v0.11 - 2026-12-01"]) {
    assert.ok(releaseProblems("0.11.0", `# Changelog\n\n${bad}\n`).length > 0, bad);
  }
});

test("the check reports a CHANGELOG with no release heading", () => {
  assert.deepEqual(releaseProblems("0.10.0", "# Changelog\n"), ["package.json is 0.10.0, the top CHANGELOG heading is undefined"]);
});
