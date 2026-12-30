// The CSS in a real browser: a dark subtree in a light page, and a light one in a dark page, get the values of their own theme.
// Set CHROME to a Chrome binary to run it (CI does, with the Chrome of the runner image); without it the tests are skipped.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { load, cssName, parseColor } from "../scripts/build.mjs";
import { tokens, modes } from "../tokens/web/tokens.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME;
const names = load().tokens.filter((t) => t.type === "color").map((t) => cssName(t.path));
const WANT = { light: tokens, dark: { ...tokens, ...modes.dark } };

// Runs in the page. Reads each colour as a browser computes it at the probe, as [r, g, b, a]. A relative colour computes to
// oklch(), which is painted on a canvas to get its sRGB bytes; every relative token is opaque.
function readColours(names) {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const read = (probe, name) => {
    probe.style.color = `var(--${name})`;
    const seen = getComputedStyle(probe).color;
    if (seen.startsWith("rgb")) {
      const [r, g, b, a = 1] = seen.match(/[\d.]+/g).map(Number);
      return [r, g, b, a];
    }
    ctx.fillStyle = seen;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const out = {};
  for (const probe of document.querySelectorAll("i")) out[probe.id] = Object.fromEntries(names.map((n) => [n, read(probe, n)]));
  document.getElementById("out").textContent = JSON.stringify(out);
}

function render(outer, inner) {
  const dir = mkdtempSync(join(tmpdir(), "tokens-dom-"));
  try {
    const css = readFileSync(join(ROOT, "tokens/web/tokens.css"), "utf8");
    const page = join(dir, "page.html");
    writeFileSync(page, `<!doctype html><html data-theme="${outer}"><meta charset="utf-8"><style>${css}</style>
<body><i id="page"></i><div data-theme="${inner}"><i id="nested"></i><div data-theme="${outer}"><i id="back"></i></div></div>
<pre id="out"></pre><script>(${readColours})(${JSON.stringify(names)})</script></body></html>`);
    const r = spawnSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", `--user-data-dir=${join(dir, "profile")}`, "--dump-dom", pathToFileURL(page).href],
      { encoding: "utf8", timeout: 60_000, maxBuffer: 32 * 1024 * 1024 });
    const json = r.stdout?.match(/<pre id="out">(\{.*?\})<\/pre>/s)?.[1];
    assert.ok(json, `no result from ${CHROME}: ${r.error ?? r.stderr}`);
    return JSON.parse(json);
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

// One message per colour that is not the theme's value: 2 of 255 per channel and 0.01 of alpha allow for the browser's rounding.
const problems = (seen, theme) => names.filter((n) => {
  const want = parseColor(WANT[theme][n]);
  return want.some((v, i) => !(Math.abs(v - seen[n][i]) <= (i === 3 ? 0.01 : 2)));
}).map((n) => `--${n} in ${theme}: ${seen[n]}, want ${WANT[theme][n]}`);

for (const [outer, inner] of [["light", "dark"], ["dark", "light"]]) {
  test(`a ${inner} subtree in a ${outer} page, and a ${outer} one inside it, get their own theme's colours`, { skip: !CHROME && "CHROME is not set" }, () => {
    const seen = render(outer, inner);
    assert.deepEqual(problems(seen.page, outer), [], "the page");
    assert.deepEqual(problems(seen.nested, inner), [], "the nested subtree");
    assert.deepEqual(problems(seen.back, outer), [], "the subtree inside it");
    assert.notDeepEqual(seen.page["surface-page"], seen.nested["surface-page"]);
  });
}
