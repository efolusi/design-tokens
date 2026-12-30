# Architecture

Shape of this repo and the contract Meridian and Glamor rely on. Read before moving public paths.

## Layout

```
design-tokens/
├── tokens.json           # authored shared source (DTCG)
├── tokens/web/           # tokens.css, 4 split .css, tokens.js (generated)
├── tokens/native/        # GlamorTokens.swift (generated)
├── tokens/email/         # email-tokens.json (generated)
├── docs/                 # token docs, consumer notes and the generated token list; index in docs/README.md
├── scripts/              # build.mjs, check-contrast.mjs, release.mjs, rc-check.mjs
├── tests/                # node --test
└── README, AGENTS, ARCHITECTURE, CONTRIBUTING, SECURITY, …
```

## Rules

1. **Root `tokens.json` is the contract.** Do not bury it under a product folder.
2. **Keep exports shallow.** `tokens/web/`, `tokens/native/` and `tokens/email/` only. No per-app nesting.
3. **Do not hand-edit generated files.** Change `tokens.json`, run `npm run build`. `npm test` fails on stale exports.

## Authored vs generated

| Path | Who writes it | Status |
|---|---|---|
| `tokens.json` | Authors | Source, committed |
| `tokens/web/*` | `scripts/build.mjs` | Generated, committed |
| `tokens/native/*` | `scripts/build.mjs` | Generated, committed |
| `tokens/email/*` | `scripts/build.mjs` | Generated, committed |
| `docs/tokens.md`, `docs/palette-*.svg` | `scripts/build.mjs` | Generated, committed |

## Consumers

- **Meridian** maps tokens into CSS custom properties and related web artifacts. It vendors `tokens.json` and `tokens/web/*.css` at a tag (`tokens/design-tokens.lock.json`, `scripts/sync_tokens.mjs --check`).
- **Glamor** (SwiftUI, for Mac, iPhone and iPad) vendors `tokens/native/GlamorTokens.swift` at a tag (`TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh`, `--check`) and wraps the values in SwiftUI types.

- **`@efolusi/email`** copies `tokens/email/email-tokens.json` at a tag.

Details: [docs/consumers.md](docs/consumers.md). The release steps: [docs/releasing.md](docs/releasing.md).

## Invariants

1. Token names and roles stay stable across platforms. Values may differ by theme or density; vocabularies should not fork.
2. No secrets, API keys, or `.env` files in this repository.
3. License stays Apache-2.0 unless the project explicitly relicenses.
