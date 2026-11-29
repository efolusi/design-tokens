# Scripts

| Script | Input | Output |
|---|---|---|
| `build.mjs` | `tokens.json` | `tokens/web/tokens.css`, `tokens/web/{colors,typography,spacing,effects}.css`, `tokens/web/tokens.js`, `tokens/native/GlamorTokens.swift` |
| `release.mjs` | `package.json`, `CHANGELOG.md`, git state | exit 1 with the problems, or the tag and release commands (printed, never run); `--notes` prints the release notes |

`node scripts/build.mjs --check` exits 1 when an output is stale. CI (`.github/workflows/checks.yml`) runs `npm run check` and `npm test` with `REQUIRE_SWIFTC=1`, so the Swift type-check cannot be skipped.

`node scripts/release.mjs` is the gate before a tag: package version equals the top CHANGELOG heading, on `main`, clean tree, `npm test` and `build.mjs --check` pass. It only prints `git tag -a vX.Y.Z -m vX.Y.Z <sha>`, the push and `gh release create` (title `vX.Y.Z`); tagging stays the coordinator's step.
