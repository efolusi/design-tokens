#!/usr/bin/env node
// release gate. Checks, then PRINTS the tag and release commands. It never tags, pushes or publishes:
// tagging is the coordinator's step (docs/releasing.md, "Steps").
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export const HEADING = /^## v(\d+\.\d+\.\d+) - \d{4}-\d{2}-\d{2}$/;
const headings = (log) => log.split("\n").filter((l) => l.startsWith("## "));

// One message per problem; an empty list means the release is consistent.
// `unreleased` lets the top section be "## Unreleased" (work on main between tags); the gate before a tag leaves it off.
export function releaseProblems(version, log, { unreleased = false } = {}) {
  let all = headings(log);
  if (unreleased && all[0] === "## Unreleased") all = all.slice(1);
  const out = all.filter((h) => !HEADING.test(h)).map((h) => `heading is not "## vX.Y.Z - YYYY-MM-DD": ${h}`);
  const top = all[0]?.match(HEADING)?.[1];
  if (top !== version) out.push(`package.json is ${version}, the top CHANGELOG heading is ${top}`);
  return out;
}

// The README's Install section names the tag to download; it must be the package version, so a reader pins the newest release.
export function readmeProblems(version, readme) {
  const start = readme.search(/^## Install$/m);
  if (start < 0) return ["README.md has no \"## Install\" section"];
  const rest = readme.slice(start + 1);
  const end = rest.search(/^## /m);
  const tags = [...(end < 0 ? rest : rest.slice(0, end)).matchAll(/v?(\d+\.\d+\.\d+)\b/g)].map((m) => m[1]);
  if (tags.length === 0) return [`README.md Install names no version; it should name v${version}`];
  return [...new Set(tags.filter((t) => t !== version))].map((t) => `README.md Install names ${t}, package.json is ${version}`);
}

// Each release section ends with what a consumer does and the rollback, the two items a consumer acts on.
export function consumerItemProblems(log, versions) {
  const out = [];
  for (const v of versions) {
    const notes = topNotes(log.slice(log.search(new RegExp(`^## v${v.replace(/\./g, "\\.")} - `, "m"))));
    if (!/^- \*\*What a consumer does\*\*/m.test(notes)) out.push(`v${v} has no "What a consumer does" item`);
    if (!/^- \*\*Rollback\*\*/m.test(notes)) out.push(`v${v} has no "Rollback" item`);
  }
  return out;
}

// The checks that need no command run. `branch` and `status` come from git (`status` is `git status --porcelain`).
export function gitProblems({ branch, status }) {
  const out = [];
  if (branch !== "main") out.push(`not on main: on ${branch || "a detached head"}`);
  if (status.trim() !== "") out.push("the working tree is not clean");
  return out;
}

// The body of the top CHANGELOG section, for the release notes.
export function topNotes(log) {
  const lines = log.split("\n");
  const start = lines.findIndex((l) => l.startsWith("## "));
  if (start < 0) return "";
  const end = lines.findIndex((l, i) => i > start && l.startsWith("## "));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n").trim();
}

// Title and tag message are the tag, vX.Y.Z, and nothing else.
export function releaseCommands(version, sha) {
  const tag = `v${version}`;
  return [
    `git tag -a ${tag} -m ${tag} ${sha}`,
    `git push origin ${tag}`,
    `gh release create ${tag} --verify-tag --title ${tag} --notes "$(node scripts/release.mjs --notes)"`,
    `gh release list`,
  ];
}

const sh = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

function main(argv) {
  const log = readFileSync(join(ROOT, "CHANGELOG.md"), "utf8");
  if (argv.includes("--notes")) return console.log(topNotes(log));
  const version = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;
  const problems = [
    ...releaseProblems(version, log),
    ...readmeProblems(version, readFileSync(join(ROOT, "README.md"), "utf8")),
    ...consumerItemProblems(log, [version]),
    ...gitProblems({ branch: sh("git", ["branch", "--show-current"]).trim(), status: sh("git", ["status", "--porcelain"]) }),
  ];
  if (problems.length === 0) {
    for (const [name, cmd, args] of [["npm test", "npm", ["test"]], ["build.mjs --check", "node", ["scripts/build.mjs", "--check"]]]) {
      try { sh(cmd, args); } catch (e) { problems.push(`${name} failed:\n${e.stdout ?? ""}${e.stderr ?? ""}`.trimEnd()); }
    }
  }
  if (problems.length > 0) {
    console.error(problems.map((p) => `- ${p}`).join("\n"));
    process.exit(1);
  }
  console.log(`Checks pass for v${version}. Run these yourself (the script does not tag, push or publish):\n`);
  console.log(releaseCommands(version, sh("git", ["rev-parse", "HEAD"]).trim()).join("\n"));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
