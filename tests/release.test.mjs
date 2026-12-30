import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { releaseProblems, readmeProblems, consumerItemProblems, gitProblems, topNotes, releaseCommands } from "../scripts/release.mjs";

// the package version is the top CHANGELOG heading, and every heading is `## vX.Y.Z - YYYY-MM-DD`.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");

test("the package version equals the top CHANGELOG heading and every heading has the agreed form", () => {
  // Between releases the top section may be "## Unreleased"; the gate before a tag (release.mjs) does not allow it.
  assert.deepEqual(releaseProblems(JSON.parse(read("package.json")).version, read("CHANGELOG.md"), { unreleased: true }), []);
});

test("the README Install section names the package version and no other", () => {
  assert.deepEqual(readmeProblems(JSON.parse(read("package.json")).version, read("README.md")), []);
});

test("the README check reports an old tag, a missing tag and a missing section", () => {
  const readme = (body) => `# X\n\n## Install\n\n${body}\n\n## Example\n\nv9.9.9\n`;
  assert.deepEqual(readmeProblems("0.22.0", readme("curl .../v0.21.0.tar.gz")), ["README.md Install names 0.21.0, package.json is 0.22.0"]);
  assert.deepEqual(readmeProblems("0.22.0", readme("Take the newest one.")), ["README.md Install names no version; it should name v0.22.0"]);
  assert.deepEqual(readmeProblems("0.22.0", "# X\n"), ['README.md has no "## Install" section']);
  assert.deepEqual(readmeProblems("0.22.0", readme("v0.22.0 and design-tokens-0.22.0")), [], "a later section is not read");
});

test("every release from v0.18.0 says what a consumer does and how to roll back", () => {
  const versions = [...read("CHANGELOG.md").matchAll(/^## v(\d+)\.(\d+)\.(\d+) - /gm)]
    .filter((m) => Number(m[1]) > 0 || Number(m[2]) >= 18)
    .map((m) => `${m[1]}.${m[2]}.${m[3]}`);
  assert.ok(versions.includes("0.18.0"));
  assert.deepEqual(consumerItemProblems(read("CHANGELOG.md"), versions), []);
});

test("the consumer item check reports a section without either item", () => {
  const log = "# Changelog\n\n## v0.2.0 - 2026-12-02\n\n- **What a consumer does**: x\n- **Rollback**: y\n\n## v0.1.0 - 2026-12-01\n\n- x\n";
  assert.deepEqual(consumerItemProblems(log, ["0.2.0"]), []);
  assert.deepEqual(consumerItemProblems(log, ["0.1.0"]), ['v0.1.0 has no "What a consumer does" item', 'v0.1.0 has no "Rollback" item']);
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
  assert.deepEqual(gitProblems({ branch: "feature", status: "" }), ["not on main: on feature"]);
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
