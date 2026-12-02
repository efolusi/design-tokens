import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, OUTPUTS, buildEmail, EMAIL_ROLES, parseColor } from "../scripts/build.mjs";
import { ratio } from "../scripts/check-contrast.mjs";

// DT38 (MD159): the email layout cannot read CSS variables, so design-tokens hands it the resolved values.
// tokens/email/email-tokens.json is generated from tokens.json like every other output: roles (light and dark hex),
// a few sizes and one font stack. A consumer vendors this one file instead of copying hex values by hand.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = "tokens/email/email-tokens.json";
const src = load();
const read = () => JSON.parse(readFileSync(join(ROOT, FILE), "utf8"));
const HEX = /^#[0-9A-F]{6}$/;

test("the email output is registered and the committed file matches tokens.json", () => {
  assert.ok(FILE in OUTPUTS, `${FILE} is not in OUTPUTS`);
  assert.equal(readFileSync(join(ROOT, FILE), "utf8"), buildEmail(src), `${FILE} is stale: run npm run build`);
});

test("every role names a token that exists and has a light and a dark hex value", () => {
  const { roles } = read();
  const paths = new Set(src.tokens.map((t) => t.path.join(".")));
  assert.equal(Object.keys(roles).length, EMAIL_ROLES.length);
  for (const [role, r] of Object.entries(roles)) {
    assert.ok(paths.has(r.token), `${role}: no token ${r.token}`);
    assert.match(r.light, HEX, `${role} light`);
    assert.match(r.dark, HEX, `${role} dark`);
  }
});

test("values are plain hex: no alias, no var(), no alpha", () => {
  assert.doesNotMatch(readFileSync(join(ROOT, FILE), "utf8"), /\{[a-z]|var\(|rgba?\(/);
});

test("the values are the ones the sso and pay samples were built from", () => {
  const { roles } = read();
  assert.deepEqual(
    [roles["bg-page"], roles["bg-card"], roles["bg-btn"], roles["t-btn"]].map((r) => [r.light, r.dark]),
    [["#FCFBF9", "#1C1814"], ["#FFFFFF", "#26201B"], ["#CD8F69", "#CD8F69"], ["#1E1A14", "#1E1A14"]],
  );
});

// Text on what it is drawn on, at 4.5:1 in both themes. The notice roles sit on their own background; the rest on card and page.
const PAIRS = [
  ...["t-ink", "t-body", "t-muted", "t-link"].flatMap((t) => ["bg-card", "bg-page"].map((b) => [t, b])),
  ["t-btn", "bg-btn"], ["t-note", "bg-note"], ["t-ink", "bg-note"], ["t-link", "bg-note"],
  ...["success", "warning", "danger", "info"].map((s) => [`t-${s}`, `bg-${s}`]),
];

test("every text role reads at 4.5:1 on its background in light and dark", () => {
  const { roles } = read();
  const low = [];
  for (const mode of ["light", "dark"]) for (const [t, b] of PAIRS) {
    const r = ratio(parseColor(roles[t][mode]).slice(0, 3), parseColor(roles[b][mode]).slice(0, 3));
    if (r < 4.5) low.push(`${mode} ${t} on ${b}: ${r.toFixed(2)}`);
  }
  assert.deepEqual(low, []);
});

test("sizes and the font stack are present and the stack has no remote or brand face", () => {
  const { size, font } = read();
  assert.deepEqual(Object.keys(size).sort(), ["body", "button", "radiusButton", "radiusCard", "radiusNotice", "small", "tap", "title"]);
  assert.equal(size.body, "16px");
  assert.equal(size.tap, "44px");
  assert.match(font, /Arial,sans-serif$/);
  assert.doesNotMatch(font, /Figtree|Bricolage/);
});
