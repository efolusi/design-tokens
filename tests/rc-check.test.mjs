import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, refusals, line, candidate } from "../scripts/rc-check.mjs";

// DT29: the release-candidate check. Unit tests for the pure parts, then runs of the script against stand-in consumers and a
// throwaway tokens repo. The stand-ins use the same network calls as the real consumer scripts (git ls-remote, git clone, curl on
// github.com URLs), so they pass only when the script has pointed those calls at the local repo.
const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "rc-check.mjs");
const URL_BASE = "https://github.com/efolusi/design-tokens";
const sh = (cwd, ...a) => execFileSync("git", ["-C", cwd, "-c", "user.name=t", "-c", "user.email=t@example.test", ...a], { encoding: "utf8" }).trim();
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", env: { ...process.env, CI: "true" } });

const MERIDIAN = `import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const arg = process.argv[2];
if (arg === "--check") {
  if (!fs.existsSync("tokens/colors.css")) { console.error("vendored tokens differ"); process.exit(1); }
  console.log("vendored tokens match"); process.exit(0);
}
if (!execFileSync("git", ["ls-remote", "--tags", "${URL_BASE}", "refs/tags/" + arg], { encoding: "utf8" }).trim()) { console.error(arg + " is not a tag"); process.exit(2); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fake-"));
execFileSync("git", ["-c", "advice.detachedHead=false", "clone", "-q", "--depth", "1", "--branch", arg, "${URL_BASE}", tmp]);
fs.mkdirSync("tokens", { recursive: true });
fs.writeFileSync("tokens/colors.css", fs.readFileSync(path.join(tmp, "tokens/web/colors.css")));
`;
const GLAMOR = `#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
TOKENS_VERSION="v0.1.0"
TOKENS_COMMIT="0000000000000000000000000000000000000000"
tagged=$(git ls-remote ${URL_BASE} "refs/tags/$TOKENS_VERSION^{}" | cut -f1)
[ "$tagged" = "$TOKENS_COMMIT" ] || { echo "design-tokens $TOKENS_VERSION points at \${tagged:-nothing}, not $TOKENS_COMMIT" >&2; exit 1; }
tmp=$(mktemp); trap 'rm -f "$tmp"' EXIT
curl -fsSL "https://raw.githubusercontent.com/efolusi/design-tokens/$TOKENS_COMMIT/tokens/native/GlamorTokens.swift" -o "$tmp"
if [ "\${1:-}" = "--check" ]; then cmp -s "$tmp" out.swift || { echo "out.swift differs" >&2; exit 1; }; echo ok; exit 0; fi
cp "$tmp" out.swift
`;

function fixture({ withColors = true, withSwift = true, annotated = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "rc-test-"));
  const tokens = join(dir, "tokens"), meridian = join(dir, "meridian"), glamor = join(dir, "glamor");
  mkdirSync(tokens);
  sh(tokens, "init", "-q");
  mkdirSync(join(tokens, "tokens/web"), { recursive: true });
  mkdirSync(join(tokens, "tokens/native"), { recursive: true });
  if (withColors) writeFileSync(join(tokens, "tokens/web/colors.css"), ":root{}\n");
  if (withSwift) writeFileSync(join(tokens, "tokens/native/GlamorTokens.swift"), "enum T {}\n");
  writeFileSync(join(tokens, "README"), "x\n");
  sh(tokens, "add", "-A");
  sh(tokens, "commit", "-qm", "c");
  if (annotated) sh(tokens, "tag", "-a", "v1.0.0-rc.1", "-m", "rc");
  else sh(tokens, "tag", "v1.0.0-rc.1");
  for (const d of [join(meridian, "scripts"), join(glamor, "scripts")]) mkdirSync(d, { recursive: true });
  writeFileSync(join(meridian, "scripts/sync_tokens.mjs"), MERIDIAN);
  writeFileSync(join(glamor, "scripts/vendor-tokens.sh"), GLAMOR);
  return { dir, tokens, meridian, glamor, args: ["v1.0.0-rc.1", "--meridian", meridian, "--glamor", glamor, "--tokens", tokens] };
}

test("arguments: tag, both consumer paths, optional tokens path", () => {
  const a = parseArgs(["v1.0.0-rc.1", "--meridian", "m", "--glamor", "g"]);
  assert.equal(a.tag, "v1.0.0-rc.1");
  assert.match(a.meridian, /\/m$/);
  assert.match(a.glamor, /\/g$/);
  assert.ok(a.tokens.length > 0);
});

test("arguments: a missing tag, a missing path or an unknown option is refused with its reason", () => {
  assert.deepEqual(parseArgs(["--meridian", "m", "--glamor", "g"]), { refusal: "no candidate tag" });
  assert.deepEqual(parseArgs(["v1", "--glamor", "g"]), { refusal: "no --meridian path" });
  assert.deepEqual(parseArgs(["v1", "--meridian", "m"]), { refusal: "no --glamor path" });
  assert.deepEqual(parseArgs(["v1", "--meridian"]), { refusal: "--meridian needs a path" });
  assert.deepEqual(parseArgs(["v1", "--meridian", "--glamor", "g"]), { refusal: "--meridian needs a path" });
  assert.deepEqual(parseArgs(["v1", "--x"]), { refusal: "unknown option --x" });
  assert.deepEqual(parseArgs(["v1", "v2"]), { refusal: "more than one tag: v1, v2" });
});

test("result line: name, PASS or FAIL, then the detail", () => {
  assert.equal(line("Meridian", true, "ok"), "Meridian  PASS  ok");
  assert.equal(line("Glamor", false, "why"), "Glamor    FAIL  why");
});

test("refusal: a missing checkout path or a checkout without the consumer script names the path", () => {
  const f = fixture();
  try {
    assert.deepEqual(refusals(f), []);
    assert.deepEqual(refusals({ ...f, meridian: join(f.dir, "nope") }), [`Meridian checkout not found: ${join(f.dir, "nope")}`]);
    assert.deepEqual(refusals({ ...f, glamor: f.tokens }), [`Glamor checkout has no scripts/vendor-tokens.sh: ${f.tokens}`]);
    assert.equal(refusals({ tokens: join(f.dir, "a"), meridian: join(f.dir, "b"), glamor: join(f.dir, "c") }).length, 3);
  } finally { rmSync(f.dir, { recursive: true, force: true }); }
});

test("the script refuses a missing checkout with exit 2, the reason on stderr and nothing on stdout", () => {
  const f = fixture();
  try {
    const r = run("v1.0.0-rc.1", "--meridian", join(f.dir, "nope"), "--glamor", f.glamor, "--tokens", f.tokens);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, "");
    assert.match(r.stderr, /rc-check: refused: Meridian checkout not found: .*nope/);
    const bare = run();
    assert.equal(bare.status, 2);
    assert.match(bare.stderr, /refused: no candidate tag[\s\S]*usage: node scripts\/rc-check\.mjs/);
  } finally { rmSync(f.dir, { recursive: true, force: true }); }
});

test("the candidate must be an annotated tag of the tokens repo", () => {
  const light = fixture({ annotated: false });
  const ok = fixture();
  try {
    assert.match(candidate(light.tokens, "v1.0.0-rc.1").refusal, /lightweight tag/);
    assert.match(candidate(ok.tokens, "v9.9.9").refusal, /not a tag/);
    assert.match(candidate(ok.tokens, "v1.0.0-rc.1").commit, /^[0-9a-f]{40}$/);
    const r = run(...light.args);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /lightweight tag/);
  } finally { for (const f of [light, ok]) rmSync(f.dir, { recursive: true, force: true }); }
});

test("a good candidate gives one PASS line per consumer, exit 0, offline, and leaves the checkouts unchanged", () => {
  const f = fixture();
  try {
    const r = run(...f.args);
    assert.equal(r.status, 0, r.stderr + r.stdout);
    const rows = r.stdout.trimEnd().split("\n");
    assert.equal(rows.length, 2);
    assert.match(rows[0], /^Meridian {2}PASS {2}sync_tokens\.mjs --check on v1\.0\.0-rc\.1$/);
    assert.match(rows[1], /^Glamor {4}PASS {2}vendor-tokens\.sh --check on v1\.0\.0-rc\.1 \(pinned v0\.1\.0\)$/);
    assert.equal(spawnSync("test", ["-e", join(f.glamor, "out.swift")]).status, 1, "the Glamor checkout got no copy");
    assert.equal(spawnSync("test", ["-e", join(f.meridian, "tokens")]).status, 1, "the Meridian checkout got no copy");
  } finally { rmSync(f.dir, { recursive: true, force: true }); }
});

test("a candidate that lacks a file a consumer vendors fails that consumer with the reason, exit 1", () => {
  const noColors = fixture({ withColors: false });
  const noSwift = fixture({ withSwift: false });
  try {
    const a = run(...noColors.args);
    assert.equal(a.status, 1);
    const [m, g] = a.stdout.trimEnd().split("\n");
    assert.match(m, /^Meridian {2}FAIL {2}taking v1\.0\.0-rc\.1: .*colors\.css/);
    assert.match(g, /^Glamor {4}PASS /);
    const b = run(...noSwift.args);
    assert.equal(b.status, 1);
    const [m2, g2] = b.stdout.trimEnd().split("\n");
    assert.match(m2, /^Meridian {2}PASS /);
    assert.match(g2, /^Glamor {4}FAIL {2}taking v1\.0\.0-rc\.1: .*GlamorTokens\.swift/);
  } finally { for (const f of [noColors, noSwift]) rmSync(f.dir, { recursive: true, force: true }); }
});
