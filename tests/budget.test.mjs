import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// DT28: output size budget in bytes. Measured at v0.10.0 (23716, 19238, 32572); each limit is that size plus 20%, rounded up
// to 100. The last five releases grew each file by under 4% in total. Raise a limit only in the pull request that needs it.
// Raised with the marketing card tones (36 colour tokens): measured then at 29468, 24514 and 42018, plus 20%, rounded up to 100.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LIMITS = {
  "tokens/web/tokens.css": 44700, // raised with the severity colours (18 tokens): 37216 bytes, plus 20%, rounded up to 100
  "tokens/web/tokens.js": 29500,
  "tokens/native/GlamorTokens.swift": 50500,
  "tokens/email/email-tokens.json": 3800, // DT38: 3118 bytes at the first build, plus 20%, rounded up to 100
};

// One message per file over its limit; an empty list means the budget holds.
const overBudget = (sizes, limits) =>
  Object.entries(limits)
    .filter(([file, limit]) => sizes[file] > limit)
    .map(([file, limit]) => `${file} is ${sizes[file]} bytes, over its limit of ${limit}`);

const sizeOf = (file) => statSync(join(ROOT, file)).size;
const sizes = Object.fromEntries(Object.keys(LIMITS).map((f) => [f, sizeOf(f)]));

test("tokens.css, tokens.js, GlamorTokens.swift and email-tokens.json stay under their size limit", () => {
  assert.deepEqual(overBudget(sizes, LIMITS), []);
});

test("the check names a file that grows past its limit", () => {
  const grown = { ...sizes, "tokens/web/tokens.js": LIMITS["tokens/web/tokens.js"] + 1 };
  assert.deepEqual(overBudget(grown, LIMITS), [`tokens/web/tokens.js is ${LIMITS["tokens/web/tokens.js"] + 1} bytes, over its limit of 29500`]);
});

test("a file exactly at its limit passes", () => {
  assert.deepEqual(overBudget({ ...sizes, "tokens/web/tokens.css": LIMITS["tokens/web/tokens.css"] }, LIMITS), []);
});
