#!/usr/bin/env node
// DT29: release-candidate check. Runs Meridian `sync_tokens.mjs` and Glamor `vendor-tokens.sh` against a candidate tag of this repo,
// each in a throwaway copy of the consumer checkout, and prints one line per consumer. It needs no network and changes no checkout.
// Usage: node scripts/rc-check.mjs <tag> --meridian <path> --glamor <path> [--tokens <path>]   (exit 1 on any FAIL, 2 on a refusal)
//
// The consumers' scripts talk to github.com. Two seams point them at the local tokens repo instead:
//   - git: `url.<local>.insteadOf https://github.com/efolusi/design-tokens` (GIT_CONFIG_*), so ls-remote and clone read the local tag;
//   - curl: a one-line stand-in on PATH that answers the raw.githubusercontent.com URL with `git show <commit>:<path>`.
// In the copy each consumer takes the candidate (Meridian `sync_tokens.mjs <tag>`; Glamor with TOKENS_VERSION and TOKENS_COMMIT set,
// then `vendor-tokens.sh`), then runs its own `--check`. Glamor's `^{}` lookup means a lightweight tag fails there, so it is refused here.
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO_URL = "https://github.com/efolusi/design-tokens";
const MERIDIAN_SCRIPT = "scripts/sync_tokens.mjs";
const GLAMOR_SCRIPT = "scripts/vendor-tokens.sh";
const SKIP = new Set([".git", "node_modules", ".build", ".swiftpm"]);

export const USAGE = "usage: node scripts/rc-check.mjs <tag> --meridian <path> --glamor <path> [--tokens <path>]";

// -> { tag, meridian, glamor, tokens } or { refusal }. Paths are made absolute; the files are checked by `refusals`.
export function parseArgs(argv) {
  const out = { tag: null, meridian: null, glamor: null, tokens: ROOT };
  const flags = { "--meridian": "meridian", "--glamor": "glamor", "--tokens": "tokens" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a in flags) {
      if (!argv[i + 1] || argv[i + 1].startsWith("--")) return { refusal: `${a} needs a path` };
      out[flags[a]] = resolve(argv[++i]);
    } else if (a.startsWith("--")) return { refusal: `unknown option ${a}` };
    else if (out.tag === null) out.tag = a;
    else return { refusal: `more than one tag: ${out.tag}, ${a}` };
  }
  if (!out.tag) return { refusal: "no candidate tag" };
  if (!out.meridian) return { refusal: "no --meridian path" };
  if (!out.glamor) return { refusal: "no --glamor path" };
  return out;
}

const isDir = (p) => existsSync(p) && statSync(p).isDirectory();

// Reasons to refuse before anything runs. A missing checkout or script is a refusal, never a PASS or a FAIL.
export function refusals({ tokens, meridian, glamor }) {
  const out = [];
  if (!isDir(tokens)) out.push(`tokens checkout not found: ${tokens}`);
  if (!isDir(meridian)) out.push(`Meridian checkout not found: ${meridian}`);
  else if (!existsSync(join(meridian, MERIDIAN_SCRIPT))) out.push(`Meridian checkout has no ${MERIDIAN_SCRIPT}: ${meridian}`);
  if (!isDir(glamor)) out.push(`Glamor checkout not found: ${glamor}`);
  else if (!existsSync(join(glamor, GLAMOR_SCRIPT))) out.push(`Glamor checkout has no ${GLAMOR_SCRIPT}: ${glamor}`);
  return out;
}

const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

// The commit an annotated tag points at, or a refusal reason.
export function candidate(tokens, tag) {
  try {
    if (git(tokens, "cat-file", "-t", `refs/tags/${tag}`) !== "tag") return { refusal: `${tag} is a lightweight tag; Glamor resolves ${tag}^{}, so make it annotated (git tag -a)` };
    return { commit: git(tokens, "rev-parse", `${tag}^{commit}`) };
  } catch {
    return { refusal: `${tag} is not a tag in ${tokens}` };
  }
}

// One result line: `Meridian  PASS  detail` or `Meridian  FAIL  reason`.
export const line = (name, pass, detail) => `${name.padEnd(8)}  ${pass ? "PASS" : "FAIL"}  ${detail}`;

// The line that says what went wrong: the first "...Error:" or "fatal:" line, else the last line that is not a stack frame, a blank or the Node footer.
const lastLine = (r) => {
  const rows = `${r.stderr ?? ""}\n${r.stdout ?? ""}`.split("\n").map((l) => l.trim()).filter((l) => l && !/^at /.test(l) && !/^Node\.js v/.test(l) && l !== "^");
  return (rows.find((l) => /^(\w*Error|fatal|error)\b/.test(l)) ?? rows.pop() ?? `exit ${r.status}`).slice(0, 300);
};

function copyCheckout(src, dest) {
  cpSync(src, dest, { recursive: true, filter: (p) => !SKIP.has(p.split(/[\\/]/).pop()) });
}

function seamEnv(tokens, commit, binDir) {
  const env = { ...process.env };
  delete env.CI; // Meridian's --check adds a network check under CI=true.
  Object.assign(env, {
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: `url.${pathToFileURL(tokens).href}.insteadOf`,
    GIT_CONFIG_VALUE_0: REPO_URL,
    RC_TOKENS: tokens,
    RC_COMMIT: commit,
    PATH: `${binDir}${process.platform === "win32" ? ";" : ":"}${env.PATH}`,
  });
  return env;
}

// A `curl` for the raw.githubusercontent.com URL of vendor-tokens.sh: $RC_COMMIT must be the commit in the URL.
const CURL_STANDIN = `#!/bin/sh
out=""; url=""
while [ $# -gt 0 ]; do
  case "$1" in -o) out="$2"; shift 2;; -*) shift;; *) url="$1"; shift;; esac
done
case "$url" in
  https://raw.githubusercontent.com/efolusi/design-tokens/$RC_COMMIT/*) git -C "$RC_TOKENS" show "$RC_COMMIT:\${url#*/$RC_COMMIT/}" > "$out" ;;
  *) echo "rc-check: curl is only a stand-in for design-tokens at $RC_COMMIT, got $url" >&2; exit 22 ;;
esac
`;

const pinned = (text, re) => text.match(re)?.[1];

function runMeridian({ meridian, tag, tokens, commit, tmp, binDir }) {
  const dir = join(tmp, "meridian");
  copyCheckout(meridian, dir);
  const was = (() => { try { return JSON.parse(readFileSync(join(meridian, "tokens/design-tokens.lock.json"), "utf8")).ref; } catch { return undefined; } })();
  const env = seamEnv(tokens, commit, binDir);
  const run = (arg) => spawnSync(process.execPath, [MERIDIAN_SCRIPT, arg], { cwd: dir, env, encoding: "utf8" });
  const take = run(tag);
  if (take.status !== 0) return line("Meridian", false, `taking ${tag}: ${lastLine(take)}`);
  const check = run("--check");
  if (check.status !== 0) return line("Meridian", false, `sync_tokens.mjs --check: ${lastLine(check)}`);
  return line("Meridian", true, `sync_tokens.mjs --check on ${tag}${was ? ` (pinned ${was})` : ""}`);
}

function runGlamor({ glamor, tag, tokens, commit, tmp, binDir }) {
  const dir = join(tmp, "glamor");
  copyCheckout(glamor, dir);
  const script = join(dir, GLAMOR_SCRIPT);
  const text = readFileSync(script, "utf8");
  const was = pinned(text, /^TOKENS_VERSION="([^"]*)"/m);
  const set = text.replace(/^TOKENS_VERSION="[^"]*"/m, `TOKENS_VERSION="${tag}"`).replace(/^TOKENS_COMMIT="[^"]*"/m, `TOKENS_COMMIT="${commit}"`);
  if (set === text && was !== tag) return line("Glamor", false, "TOKENS_VERSION or TOKENS_COMMIT not found in vendor-tokens.sh");
  writeFileSync(script, set);
  const env = seamEnv(tokens, commit, binDir);
  const run = (...args) => spawnSync("bash", [GLAMOR_SCRIPT, ...args], { cwd: dir, env, encoding: "utf8" });
  const take = run();
  if (take.status !== 0) return line("Glamor", false, `taking ${tag}: ${lastLine(take)}`);
  const check = run("--check");
  if (check.status !== 0) return line("Glamor", false, `vendor-tokens.sh --check: ${lastLine(check)}`);
  return line("Glamor", true, `vendor-tokens.sh --check on ${tag}${was ? ` (pinned ${was})` : ""}`);
}

// Returns { lines, ok }. Throws nothing for a consumer failure; refusals are the caller's.
export function rcCheck({ tag, meridian, glamor, tokens, commit }) {
  const tmp = mkdtempSync(join(tmpdir(), "rc-check-"));
  try {
    const binDir = join(tmp, "bin");
    mkdirSync(binDir);
    writeFileSync(join(binDir, "curl"), CURL_STANDIN);
    chmodSync(join(binDir, "curl"), 0o755);
    const ctx = { tag, tokens, commit, tmp, binDir };
    const lines = [runMeridian({ ...ctx, meridian }), runGlamor({ ...ctx, glamor })];
    return { lines, ok: lines.every((l) => l.slice(10, 14) === "PASS") };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const reasons = args.refusal ? [args.refusal] : refusals(args);
  if (!reasons.length) {
    const c = candidate(args.tokens, args.tag);
    if (c.refusal) reasons.push(c.refusal);
    else args.commit = c.commit;
  }
  if (reasons.length) {
    for (const r of reasons) console.error(`rc-check: refused: ${r}`);
    if (args.refusal) console.error(USAGE);
    process.exit(2);
  }
  const { lines, ok } = rcCheck(args);
  console.log(lines.join("\n"));
  process.exit(ok ? 0 : 1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
