# Security policy

## Supported versions

| Version | Supported |
|---|---|
| `main` | Yes. Fixes land here first |
| The newest release ([releases](https://github.com/efolusi/design-tokens/releases/latest)) | Yes |
| Older releases | No. Move to the newest release |

## Reporting a vulnerability

This repo holds design tokens and generated platform exports. It has no hosted backend, no telemetry, and collects no data. A malicious token edit can retheme every Meridian and Glamor consumer. A compromised release pipeline could publish poisoned exports.

Report privately via [GitHub private vulnerability reporting](https://github.com/efolusi/design-tokens/security/advisories/new). If you cannot use GitHub, write to **security@efolusi.com**. Do not open a public issue. Include the file, a reproduction, and impact. We read every report and answer as soon as we can.

## Scope

- `tokens.json` and the generated files under `tokens/`
- The scripts under `scripts/` and the workflows under `.github/workflows/`
- The release tags and their archives

Out of scope: bugs that only live in Meridian, Glamor, or apps (report there unless the root cause is a token or export in this repo).

## Repo hygiene

- Do not commit secrets, private keys, or `.env` files.
- Treat token files as supply-chain surface for every Efolusi UI that consumes them.
