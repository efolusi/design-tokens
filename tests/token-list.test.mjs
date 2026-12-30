// docs/tokens.md and the palette pictures are generated from the tokens. tests/build.test.mjs checks that the committed files are
// fresh; this checks that the builders leave no token out and show the right values.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { load, buildTokenList, buildPalette, GROUP_PAGES } from "../scripts/build.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = load();
const list = buildTokenList(src);

test("the token list has one row per token", () => {
  const rows = [...list.matchAll(/^\| `([^`]+)` \| `--/gm)].map((m) => m[1]);
  assert.deepEqual(rows.sort(), src.tokens.map((t) => t.path.join(".")).sort());
});

test("a row gives the names per platform, the resolved values and the use", () => {
  assert.match(list, /^\| `surface\.page` \| `--surface-page` \| `Color\.surfacePage` \| `#fcfbf9` \| `#[0-9a-f]{6}` \| .+ \|$/m);
  assert.match(list, /^\| `space\.4` \| `--space-4` \| `Length\.space4` \| `16px` \|/m);
  assert.match(list, /^\| `font\.sans` \| `--font-sans` \| web only \|/m);
  assert.doesNotMatch(list, /undefined|NaN|\| `\{/);
});

test("a pipe or a line break in a description does not break the row", () => {
  const one = { ...src, tokens: [{ path: ["surface", "x"], type: "color", value: "#FFFFFF", modes: {}, description: "a | b\nc" }] };
  assert.ok(buildTokenList(one).includes("| `surface.x` | `--surface-x` | `Color.surfaceX` | `#ffffff` | a \\| b c |\n"));
});

test("every page a group links to exists, and every linked group exists", () => {
  const groups = new Set(src.tokens.map((t) => t.path[0]));
  for (const [group, page] of Object.entries(GROUP_PAGES)) {
    assert.ok(groups.has(group), group);
    assert.ok(existsSync(join(ROOT, "docs", page.split("#")[0])), page);
  }
});

test("each palette picture has a swatch per colour token, on the ground of its mode", () => {
  const count = src.tokens.filter((t) => t.type === "color").length;
  const ground = (svg) => svg.match(/<rect width="\d+" height="\d+" fill="([^"]+)"\/>/)[1];
  const light = buildPalette(null)(src), dark = buildPalette("dark")(src);
  for (const svg of [light, dark]) assert.equal(svg.match(/<rect /g).length, count + 1, "one per token, and the ground");
  assert.equal(ground(light), "#FCFBF9");
  assert.notEqual(ground(dark), "#FCFBF9");
});
