# Contributing to design-tokens

Apache-2.0. Token changes here should stay usable by both Meridian (web) and Glamor (SwiftUI, for Mac, iPhone and iPad).

## Layout

- Authored source: root `tokens.json`
- Generated exports: `tokens/web/`, `tokens/native/`, `tokens/email/` (written by `npm run build`, never by hand)
- Generated docs: `docs/tokens.md`, `docs/palette-light.svg`, `docs/palette-dark.svg` (the same build)
- Docs: [docs/README.md](docs/README.md); how a consumer reads the tokens: [docs/consumers.md](docs/consumers.md); how a release is made: [docs/releasing.md](docs/releasing.md)

Do not add a deep product-specific tree. Keep names and roles shared.

## Local checks

Needs Node 20 or newer; `npm test` type-checks the Swift export when `swiftc` is installed. CI (`.github/workflows/checks.yml`) runs on every pull request:

| Check | What it fails on |
|---|---|
| `npm run lint` | a script or test that does not parse, trailing whitespace, a conflict marker |
| `npm run check` | a generated file that does not match `tokens.json` |
| `npm test` | a broken token rule; in CI also the Swift type-check and the CSS in a real Chrome |
| `npm run contrast` | a text or icon pair on glass below WCAG AA |
| `node scripts/release.mjs --pull-request HEAD^1` | a pull request that changes the version and whose release text is not complete ([docs/releasing.md](docs/releasing.md#steps)) |

The browser test (`tests/dom.test.mjs`) is skipped unless `CHROME` names a Chrome binary.

1. Edit `tokens.json`.
2. Run `npm run build`, then `npm run lint`, `npm test` and `npm run contrast`. Commit the regenerated files under `tokens/` and `docs/` with the source.
3. Say in the PR which consumer you tested (Meridian, Glamor, or both).
4. Do not invent a second vocabulary for one platform.

### Workflow files

When a pull request changes a file in `.github/workflows/`, run both linters over it and fix every high and medium finding:

```sh
actionlint
zizmor --offline .github/workflows
```

They are not in CI on purpose. Each is a separate program to install (actionlint is a Go binary, zizmor is a Python or Rust tool), and this repo has no dependency tree to hang them on. What CI does check is in `tests/workflows.test.mjs`: no checkout keeps its token (the one rule zizmor found here), and the lint and the release gate stay in `checks.yml`.

## Rules

- Every surface, text, border, accent and status colour token has a `$description` that says when to use it. `npm run build` fails without one.
- Prefer additive tokens over renaming. Renames need a migration note in both consumer repos, and the old and new name on one line of the CHANGELOG (the release gate checks it).
- No secrets or `.env` files.
- Keep Apache-2.0 unless the project relicenses.

## Before a PR

- [ ] Change is described in terms of token name / role / value
- [ ] Impact on Meridian and Glamor called out (even if only one is updated yet)
- [ ] No hand-patched export file that a generator should produce

## License

By contributing, you agree your contributions are licensed under the Apache License 2.0.
