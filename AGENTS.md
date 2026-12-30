# Agent notes for design-tokens

One token source, `tokens.json`, built into CSS and JavaScript (Meridian and any web page), Swift (Glamor) and resolved colours for email. No dependencies: Node 20 or newer runs everything.

## Before you change something

| You are about to | Read |
|---|---|
| Add, change or rename a token | [CONTRIBUTING.md](CONTRIBUTING.md), then the page of its group in [docs/README.md](docs/README.md) |
| Look up a token's name, value or use | [docs/tokens.md](docs/tokens.md) |
| Move a file or change an output's path or shape | [ARCHITECTURE.md](ARCHITECTURE.md): consumers copy these paths |
| Change a script | [scripts/README.md](scripts/README.md) |
| Prepare a release | [docs/releasing.md](docs/releasing.md) |
| Report a vulnerability | [SECURITY.md](SECURITY.md); never a public issue |

## Traps

- Edit `tokens.json`, never a file under `tokens/`, `docs/tokens.md` or `docs/palette-*.svg`. `npm run build` writes them; commit them with the source.
- A changed value reaches every product that uses Meridian or Glamor. Change one only when the task asks for it, and name the effect on both.
- A token with an `increased` value also needs `increased-dark`; without it a dark screen gets the light value.
- When a size limit in `tests/budget.test.mjs` or a contrast limit fails, fix the token. Raise a size limit only in the change that needs it, with the measured size.
- A new outside dependency or action needs a maintainer's yes, a release at least 14 days old, and for an action a full commit SHA.
- `npm test` skips the Swift type-check without `swiftc` and the browser test without `CHROME`. Say so when you report a local run; CI runs both.

## Done means

`npm run build`, `npm run lint`, `npm test` and `npm run contrast` pass, and the docs of what you changed say the new thing. Leave tags and releases to a maintainer: `scripts/release.mjs` only prints the commands.
