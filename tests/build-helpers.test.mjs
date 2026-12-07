import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { load, parseColor, points, valueIn, resolver, changesIn, buildCss, buildJs, buildSwift, cssName, swiftName } from "../scripts/build.mjs";

// DT32: table-driven tests for the exported helpers of scripts/build.mjs.
// Each case names its input and the exact output or the exact error text.
const tok = (name, value, modes = {}, type = "color") => ({ path: name.split("."), type, value, modes });

test("parseColor: hex and rgba, and the exact error for anything else", () => {
  const ok = [
    ["#000000", [0, 0, 0, 1]],
    ["#FFFFFF", [255, 255, 255, 1]],
    ["#1e1a14", [30, 26, 20, 1]],
    ["#1E1A14", [30, 26, 20, 1]],
    ["rgba(0, 0, 0, 0.5)", [0, 0, 0, 0.5]],
    ["rgba(255,128,0,1)", [255, 128, 0, 1]],
    ["rgba( 10 , 20 , 30 , .25 )", [10, 20, 30, 0.25]],
  ];
  for (const [input, want] of ok) assert.deepEqual(parseColor(input), want, input);
  const bad = ["#fff", "#12345", "#1234567", "#GGGGGG", "1e1a14", "rgb(0, 0, 0)", "rgba(0, 0, 0)", "rgba(0, 0, 0, )", "rgba(0, 0, 0, -1)", "RGBA(0, 0, 0, 1)", "red", "", " #000000"];
  for (const input of bad) assert.throws(() => parseColor(input), { message: `unsupported color ${input}` }, JSON.stringify(input));
});

test("points: lengths in points, and the exact error for anything else", () => {
  const ok = [["16px", 16], ["16", 16], ["0", 0], ["0px", 0], ["-4px", -4], ["0.5px", 0.5], [12, 12]];
  for (const [input, want] of ok) assert.equal(points(input), want, String(input));
  for (const input of ["1em", "10%", "px", "", "auto", "1 px", "16PX"]) assert.throws(() => points(input), { message: `not a length: ${input}` }, JSON.stringify(input));
});

test("valueIn: first mode the token has wins, otherwise the base value", () => {
  const t = tok("x.y", "base", { dark: "d", increased: "i", "increased-dark": "id" });
  const cases = [
    [undefined, "base"],
    [null, "base"],
    [[], "base"],
    ["dark", "d"],
    ["increased", "i"],
    ["compact", "base"],
    [["increased-dark", "dark"], "id"],
    [["dark", "increased-dark"], "d"],
    [["compact", "dark"], "d"],
    [["compact", "coarse"], "base"],
  ];
  for (const [mode, want] of cases) assert.equal(valueIn(t, mode), want, JSON.stringify(mode));
  assert.equal(valueIn(tok("x.z", "base", { dark: "" }), "dark"), "", "an empty mode value is still the mode's value");
  assert.equal(valueIn(tok("x.z", "base", { dark: 0 }), "dark"), 0, "a falsy mode value is still the mode's value");
});

test("resolver: aliases, modes, chains, and mixed text", () => {
  const tokens = [
    tok("a.one", "#111111", { dark: "#222222" }),
    tok("a.two", "{a.one}"),
    tok("a.three", "{a.two}", { dark: "#333333" }),
    tok("space.1", "4px"),
    tok("space.pair", "{space.1} {space.1}"),
    tok("calc.sum", "calc({space.1} + 2px)"),
    tok("hyphen.sub-name", "{a.one}"),
    tok("plain.text", "no alias here"),
  ];
  const resolve = resolver(tokens);
  const cases = [
    ["{a.one}", null, "#111111"],
    ["{a.one}", "dark", "#222222"],
    ["{a.two}", null, "#111111"],
    ["{a.two}", "dark", "#222222"],
    ["{a.three}", null, "#111111"],
    ["{a.three}", "dark", "#333333"],
    ["{a.three}", ["compact", "dark"], "#333333"],
    ["{space.pair}", null, "4px 4px"],
    ["{calc.sum}", null, "calc(4px + 2px)"],
    ["{hyphen.sub-name}", null, "#111111"],
    ["{plain.text}", null, "no alias here"],
    ["no alias", null, "no alias"],
    [42, null, "42"],
  ];
  for (const [value, mode, want] of cases) assert.equal(resolve(value, mode), want, `${value} in ${JSON.stringify(mode)}`);
});

test("resolver: a missing alias and every loop shape throw with the path", () => {
  const resolve = resolver([
    tok("a.self", "{a.self}"),
    tok("b.one", "{b.two}"),
    tok("b.two", "{b.one}"),
    tok("c.one", "{c.two}"),
    tok("c.two", "{c.three}"),
    tok("c.three", "{c.one}"),
    tok("d.dark-only-loop", "#000000", { dark: "{d.dark-only-loop}" }),
    tok("e.points-at-missing", "{e.gone}"),
  ]);
  const cases = [
    ["{nope.at-all}", null, "alias {nope.at-all} does not name a token"],
    ["{e.points-at-missing}", null, "alias {e.gone} does not name a token"],
    ["{a.self}", null, "alias loop: a.self -> a.self"],
    ["{b.one}", null, "alias loop: b.one -> b.two -> b.one"],
    ["{c.two}", null, "alias loop: c.two -> c.three -> c.one -> c.two"],
    ["{d.dark-only-loop}", "dark", "alias loop: d.dark-only-loop -> d.dark-only-loop"],
  ];
  for (const [value, mode, message] of cases) assert.throws(() => resolve(value, mode), { message }, value);
  // A loop that exists only in one mode is fine in the others.
  assert.equal(resolve("{d.dark-only-loop}", null), "#000000");
  assert.equal(resolve("{d.dark-only-loop}", "compact"), "#000000");
});

test("changesIn: own mode value, through an alias chain, and not for unrelated modes", () => {
  const all = [
    tok("a.base", "#111111", { dark: "#222222" }),
    tok("a.alias", "{a.base}"),
    tok("a.alias2", "{a.alias}"),
    tok("a.own", "#333333", { dark: "#444444" }),
    tok("a.static", "#555555"),
    tok("a.mixed", "{a.static} {a.base}"),
    tok("a.missing", "{no.such}"),
    tok("loop.one", "{loop.two}"),
    tok("loop.two", "{loop.one}"),
  ];
  const changes = changesIn(all);
  const by = (n) => all.find((t) => t.path.join(".") === n);
  const cases = [
    ["a.base", "dark", true],
    ["a.alias", "dark", true],
    ["a.alias2", "dark", true],
    ["a.own", "dark", true],
    ["a.static", "dark", false],
    ["a.mixed", "dark", true],
    ["a.missing", "dark", false],
    ["a.base", "compact", false],
    ["a.alias2", "compact", false],
    ["loop.one", "dark", false],
  ];
  for (const [name, mode, want] of cases) assert.equal(changes(by(name), mode), want, `${name} in ${mode}`);
});

const modeDefs = {
  dark: { blocks: [{ selector: '[data-theme="dark"]' }] },
  compact: { blocks: [{ selector: '[data-density="compact"]' }] },
  coarse: { blocks: [{ media: "(pointer: coarse)", selector: ':root, [data-density="compact"]' }] },
};
const block = (css, header) => {
  const at = css.indexOf(header);
  assert.notEqual(at, -1, `no block ${header} in\n${css}`);
  return css.slice(at, css.indexOf("\n}\n", at) + 3);
};

test("buildCss: the coarse block is its own @media block with only the tokens that change", () => {
  const tokens = [
    tok("tap.min", "44px", {}, "dimension"),
    tok("control.h-md", "36px", { compact: "28px", coarse: "{tap.min}" }, "dimension"),
    tok("control.h-xl", "52px", { compact: "46px" }, "dimension"),
    tok("space.1", "4px", {}, "dimension"),
  ];
  const css = buildCss({ base: { selector: ":root" }, modeDefs, tokens });
  assert.equal(
    block(css, "@media (pointer: coarse) {"),
    '@media (pointer: coarse) {\n  :root, [data-density="compact"] {\n    --control-h-md: var(--tap-min);\n  }\n}\n',
  );
  assert.equal(block(css, '[data-density="compact"] {'), '[data-density="compact"] {\n  --control-h-md: 28px;\n  --control-h-xl: 46px;\n}\n');
  assert.equal(block(css, ":root {"), ":root {\n  --tap-min: 44px;\n  --control-h-md: 36px;\n  --control-h-xl: 52px;\n  --space-1: 4px;\n}\n");
  assert.doesNotMatch(block(css, "@media (pointer: coarse) {"), /control-h-xl|space-1|--tap-min:/);
});

test("buildCss: the coarse block comes after the compact block, so touch wins in compact", () => {
  const tokens = [tok("tap.min", "44px", {}, "dimension"), tok("control.h-md", "36px", { compact: "28px", coarse: "{tap.min}" }, "dimension")];
  const css = buildCss({ base: { selector: ":root" }, modeDefs, tokens });
  assert.ok(css.indexOf('[data-density="compact"] {') < css.indexOf("@media (pointer: coarse) {"));
});

test("buildCss: an alias of a coarse token is declared in the coarse block too", () => {
  const tokens = [
    tok("tap.min", "44px", { coarse: "48px" }, "dimension"),
    tok("control.h-md", "{tap.min}", {}, "dimension"),
    tok("space.1", "4px", {}, "dimension"),
  ];
  const css = buildCss({ base: { selector: ":root" }, modeDefs, tokens });
  assert.equal(
    block(css, "@media (pointer: coarse) {"),
    '@media (pointer: coarse) {\n  :root, [data-density="compact"] {\n    --tap-min: 48px;\n    --control-h-md: var(--tap-min);\n  }\n}\n',
  );
});

test("buildCss: a mode no token changes in writes no block", () => {
  const css = buildCss({ base: { selector: ":root" }, modeDefs, tokens: [tok("space.1", "4px", {}, "dimension")] });
  assert.doesNotMatch(css, /pointer: coarse|data-density|data-theme/);
});

test("load: reads groups, modes, base and the web-only flag from a file", () => {
  const dir = mkdtempSync(join(tmpdir(), "dt32-"));
  try {
    const file = join(dir, "tokens.json");
    const EXT = "com.efolusi.meridian";
    writeFileSync(file, JSON.stringify({
      $extensions: { [EXT]: { base: { selector: ":root" }, modes: { dark: { blocks: [{ selector: "[data-theme=dark]" }] } } } },
      $description: "ignored: a $ key at the top",
      group: {
        $description: "ignored: a $ key in a group",
        leaf: { $type: "color", $value: "#000000", $extensions: { [EXT]: { modes: { dark: "#ffffff" } } } },
        deep: { more: { stack: { $type: "dimension", $value: "4px", $extensions: { [EXT]: { "web-only": true } } } } },
        _: { $type: "number", $value: 1 },
      },
    }));
    const { base, modeDefs: defs, tokens } = load(file);
    assert.deepEqual(base, { selector: ":root" });
    assert.deepEqual(Object.keys(defs), ["dark"]);
    assert.deepEqual(tokens.map((t) => [t.path.join("."), t.type, t.value, t.modes, t.webOnly]), [
      ["group.leaf", "color", "#000000", { dark: "#ffffff" }, false],
      ["group.deep.more.stack", "dimension", "4px", {}, true],
      ["group._", "number", 1, {}, false],
    ]);
    assert.equal(cssName(tokens[2].path), "group");
    assert.equal(swiftName(tokens[1].path), "groupDeepMoreStack");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("load: a file without extensions has no modes and an empty base", () => {
  const dir = mkdtempSync(join(tmpdir(), "dt32-"));
  try {
    const file = join(dir, "tokens.json");
    writeFileSync(file, JSON.stringify({ a: { b: { $type: "number", $value: 2 } } }));
    const { base, modeDefs: defs, tokens } = load(file);
    assert.deepEqual([base, defs, tokens.length], [{}, {}, 1]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// DT-M1: a token marked native-only is in Swift and not in the CSS or the JS (a fixture: no token in tokens.json uses the flag today).
test("native-only: load reads the flag; the CSS and the JS leave the token out, Swift keeps it and resolves its alias", () => {
  const dir = mkdtempSync(join(tmpdir(), "dtm1-"));
  try {
    const file = join(dir, "tokens.json");
    const EXT = "com.efolusi.meridian";
    writeFileSync(file, JSON.stringify({
      $extensions: { [EXT]: { base: { selector: ":root" } } },
      dur: {
        modal: { $type: "duration", $value: "400ms" },
        "fixture-panel": { $type: "duration", $value: "{dur.modal}", $extensions: { [EXT]: { "native-only": true } } },
        "fixture-small": { $type: "duration", $value: "300ms", $extensions: { [EXT]: { "native-only": true } } },
      },
    }));
    const src = load(file);
    assert.deepEqual(src.tokens.map((t) => [t.path.join("."), t.nativeOnly, t.webOnly]), [
      ["dur.modal", false, false],
      ["dur.fixture-panel", true, false],
      ["dur.fixture-small", true, false],
    ]);
    const css = buildCss(src);
    assert.match(css, /--dur-modal: 400ms;/);
    assert.doesNotMatch(css, /--dur-fixture-/);
    assert.doesNotMatch(buildJs(src), /fixture-/);
    const swift = buildSwift(src);
    assert.match(swift, /static let durFixturePanel: Double = 0\.4\b/);
    assert.match(swift, /static let durFixtureSmall: Double = 0\.3\b/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// DT52: motion.press and motion.lift are web only. A web-only number stays a number in the JS (it was a string before the fix).
test("web-only: a number token is a number in the JS and out of Swift", () => {
  const dir = mkdtempSync(join(tmpdir(), "dt52-"));
  try {
    const file = join(dir, "tokens.json");
    const EXT = "com.efolusi.meridian";
    writeFileSync(file, JSON.stringify({
      $extensions: { [EXT]: { base: { selector: ":root" } } },
      motion: { press: { $type: "number", $value: "0.98", $extensions: { [EXT]: { "web-only": true } } } },
    }));
    const src = load(file);
    assert.match(buildJs(src), /"motion-press": 0\.98\b/);
    assert.match(buildCss(src), /--motion-press: 0\.98;/);
    assert.doesNotMatch(buildSwift(src), /motionPress/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
