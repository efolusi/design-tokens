import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { load, descriptionProblems, ROLE_GROUPS } from "../scripts/build.mjs";

// every surface, text, border, accent and status role token says in its $description when to use it,
// and the build fails a role token without one.
const tok = (name, type, description) => ({ path: name.split("."), type, value: "#000000", modes: {}, description });
const WHEN = "The page ground behind every card and panel.";

test("the role groups are surface, text, border, accent and status", () => {
  assert.deepEqual(ROLE_GROUPS, ["surface", "text", "border", "accent", "status"]);
});

test("every role token in tokens.json has a $description", () => {
  const { tokens } = load();
  const roles = tokens.filter((t) => ROLE_GROUPS.includes(t.path[0]) && t.type === "color");
  for (const g of ROLE_GROUPS) assert.ok(roles.some((t) => t.path[0] === g), `${g} has colour tokens, so the check is not empty`);
  assert.deepEqual(descriptionProblems(tokens), []);
  for (const t of roles) assert.ok(t.description, t.path.join("."));
});

test("descriptionProblems: one message per role token that has none, a blank one or a stub", () => {
  const cases = [
    [[tok("surface.page", "color", WHEN)], []],
    [[tok("surface.page", "color", undefined)], ["surface.page: no $description"]],
    [[tok("border.default", "color", "")], ["border.default: no $description"]],
    [[tok("accent.hover", "color", "   ")], ["accent.hover: no $description"]],
    [[tok("status.info.bg", "color", "TODO")], ["status.info.bg: $description is not a sentence about when to use it: TODO"]],
    [[tok("text.muted", "color", undefined)], ["text.muted: no $description"]],
    // Not role tokens: another group, or a text size (a dimension, not a colour role).
    [[tok("space.1", "dimension", undefined), tok("sand.50", "color", undefined), tok("text.md", "dimension", undefined)], []],
    [[tok("surface.page", "color", undefined), tok("border.default", "color", undefined)], ["surface.page: no $description", "border.default: no $description"]],
  ];
  for (const [tokens, want] of cases) assert.deepEqual(descriptionProblems(tokens), want, JSON.stringify(tokens.map((t) => t.path.join("."))));
});

test("load fails a role token without a $description and names it", () => {
  const dir = mkdtempSync(join(tmpdir(), "descriptions-"));
  try {
    const file = join(dir, "tokens.json");
    const doc = (surface) => JSON.stringify({ surface: { page: surface }, space: { 1: { $type: "dimension", $value: "4px" } } });
    writeFileSync(file, doc({ $type: "color", $value: "#FFFFFF" }));
    assert.throws(() => load(file), { message: "role tokens without a usable $description:\n  surface.page: no $description" });
    writeFileSync(file, doc({ $type: "color", $value: "#FFFFFF", $description: WHEN }));
    assert.equal(load(file).tokens.find((t) => t.path.join(".") === "surface.page").description, WHEN);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
