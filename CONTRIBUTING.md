# Contributing to design-tokens

Apache-2.0. Token changes here should stay usable by both Meridian (web) and Glamor (native).

## Layout

- Authored source: root `tokens.json`
- Exports (when they exist): `tokens/web/`, `tokens/native/`, `tokens/email/`
- Consumer notes: `docs/consumers.md`; motion scale: `docs/motion.md`

Do not add a deep product-specific tree. Keep names and roles shared.

## Local checks

No generator or CI gate yet. Until scripts land:

1. Edit `tokens.json` (or a stub under `scripts/` you are adding).
2. Say in the PR which consumer you tested (Meridian path, Glamor path, or both).
3. Do not invent a second vocabulary for one platform.

### Workflow files

When a pull request changes a file in `.github/workflows/`, run both linters over it and fix every high and medium finding:

```sh
actionlint
zizmor --offline .github/workflows
```

They are not in CI on purpose. Each is a separate program to install (actionlint is a Go binary, zizmor is a Python or Rust tool), and this repo has no dependency tree to hang them on. What CI does check is the one rule zizmor found here (`tests/workflows.test.mjs`: no checkout keeps its token).

## Rules

- Every surface, text, border, accent and status colour token has a `$description` that says when to use it. `npm run build` fails without one.
- Prefer additive tokens over renaming. Renames need a migration note in both consumer repos.
- No secrets or `.env` files.
- Keep Apache-2.0 unless the project relicenses.

## Before a PR

- [ ] Change is described in terms of token name / role / value
- [ ] Impact on Meridian and Glamor called out (even if only one is updated yet)
- [ ] No hand-patched export file that a generator should produce

## License

By contributing, you agree your contributions are licensed under the Apache License 2.0.
