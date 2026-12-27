import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { releaseProblems, gitProblems, topNotes, releaseCommands } from "../scripts/release.mjs";

// DT30: the package version is the top CHANGELOG heading, and every heading is `## vX.Y.Z - YYYY-MM-DD`.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");

test("the package version equals the top CHANGELOG heading and every heading has the agreed form", () => {
  // Between releases the top section may be "## Unreleased"; the gate before a tag (release.mjs) does not allow it.
  assert.deepEqual(releaseProblems(JSON.parse(read("package.json")).version, read("CHANGELOG.md"), { unreleased: true }), []);
});

test("an Unreleased top section passes between releases and fails the gate before a tag", () => {
  const log = "# Changelog\n\n## Unreleased\n\n- y\n\n## v0.11.0 - 2026-12-01\n\n- x\n";
  assert.deepEqual(releaseProblems("0.11.0", log, { unreleased: true }), []);
  assert.ok(releaseProblems("0.11.0", log).length > 0);
  assert.ok(releaseProblems("0.11.0", "# Changelog\n\n## v0.11.0 - 2026-12-01\n\n## Unreleased\n", { unreleased: true }).length > 0, "only on top");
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

test("the gate reports a branch that is not main and a dirty tree", () => {
  assert.deepEqual(gitProblems({ branch: "main", status: "" }), []);
  assert.deepEqual(gitProblems({ branch: "dt30", status: "" }), ["not on main: on dt30"]);
  assert.deepEqual(gitProblems({ branch: "", status: "" }), ["not on main: on a detached head"]);
  assert.deepEqual(gitProblems({ branch: "main", status: " M package.json\n" }), ["the working tree is not clean"]);
  assert.equal(gitProblems({ branch: "x", status: "?? a" }).length, 2);
});

test("the printed commands use vX.Y.Z alone as tag, tag message and release title", () => {
  const cmds = releaseCommands("0.11.0", "abc123");
  assert.equal(cmds[0], "git tag -a v0.11.0 -m v0.11.0 abc123");
  assert.equal(cmds[1], "git push origin v0.11.0");
  assert.match(cmds[2], /^gh release create v0\.11\.0 --verify-tag --title v0\.11\.0 /);
});

test("the release notes are the body of the top CHANGELOG section only", () => {
  const log = "# Changelog\n\n## v0.11.0 - 2026-12-01\n\n- new\n\n## v0.10.0 - 2026-11-28\n\n- old\n";
  assert.equal(topNotes(log), "- new");
  assert.equal(topNotes("# Changelog\n"), "");
});

test("--notes prints the top CHANGELOG body from the real file", () => {
  // The default run is not started here: it runs npm test, which would run this test again.
  const r = spawnSync(process.execPath, [join(ROOT, "scripts/release.mjs"), "--notes"], { encoding: "utf8" });
  assert.equal(r.status, 0);
  assert.ok(r.stdout.trim().length > 0);
  assert.doesNotMatch(r.stdout, /^## /m);
});
