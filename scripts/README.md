# Scripts

| Script | Input | Output |
|---|---|---|
| `build.mjs` | `tokens.json` | `tokens/web/tokens.css`, `tokens/web/{colors,typography,spacing,effects}.css`, `tokens/web/tokens.js`, `tokens/native/GlamorTokens.swift`, `tokens/email/email-tokens.json`, `docs/tokens.md`, `docs/palette-light.svg`, `docs/palette-dark.svg` |
| `check-contrast.mjs` | `tokens.json` | exit 1 when a text or icon pair of the warm glass tokens drops below WCAG AA, with the failing rows (`npm run contrast`) |
| `rc-check.mjs` | a candidate tag, a Meridian checkout, a Glamor checkout | one `PASS` or `FAIL` line per consumer; exit 1 on a FAIL, exit 2 on a refusal (no network, no checkout changed) |
| `release.mjs` | `package.json`, `CHANGELOG.md`, `README.md`, `tokens.json`, git state and tags | exit 1 with the problems, or the tag and release commands (printed, never run); `--notes` prints the release notes; `--pull-request <base>` checks the release text only, when the version differs from the base |

`node scripts/build.mjs --check` exits 1 when an output is stale. CI (`.github/workflows/checks.yml`) runs `npm run lint`, `npm run check` and `npm test` with `REQUIRE_SWIFTC=1` and `CHROME=google-chrome`, so the Swift type-check and the browser test cannot be skipped, then `release.mjs --pull-request HEAD^1` on a pull request.

`node scripts/rc-check.mjs vX.Y.Z-rc.N --meridian <path> --glamor <path>` is the release-candidate step of [docs/releasing.md](../docs/releasing.md#release-candidate): each consumer takes the candidate in a throwaway copy and runs its own `--check`. The candidate must be an annotated tag. Tests: `tests/rc-check.test.mjs`.

`node scripts/release.mjs` is the gate before a tag: package version equals the top CHANGELOG heading, every renamed token listed, on `main`, clean tree, an annotated `vX.Y.Z-rc.N` on the same commit, `npm test` and `build.mjs --check` pass. It only prints `git tag -a vX.Y.Z -m vX.Y.Z <sha>`, the push and `gh release create` (title `vX.Y.Z`); tagging stays the maintainer's step.
