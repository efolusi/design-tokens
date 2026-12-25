# design-tokens

Shared design tokens for [Meridian](https://github.com/efolusi/meridian) (web) and [Glamor](https://github.com/efolusi/glamor) (native), by [Efolusi](https://efolusi.com).

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-7A4E2B.svg)](LICENSE)

Framework-agnostic JSON. Consumers map names into CSS, Swift, or other platforms. They should not invent a second set of color or space roles.

## What's here

| Path | What it is |
|---|---|
| `tokens.json` | Authored shared source, DTCG format |
| `tokens/` | Export dirs: `web/`, `native/`, `email/` |
| `assets/design-tokens.svg` | The logo: one colour, shape only, paint it through a CSS mask. The same file is `public/design-tokens.svg` on efolusi.com. The marks of all Efolusi products come from `efolusi/efolusi` (`public/<product>.svg`) |
| `docs/consumers.md` | How Meridian and Glamor use this repo |
| `docs/motion.md` | The motion scale, its reduced-motion rule and the renames |
| `docs/status.md` | The status layer, the brand and sand mappings, the loop durations |
| `docs/glass.md` | The warm glass palette, `glass.strength` and the material derived from it, the fallbacks, the rules for components |
| `docs/sizes.md` | The font size steps down to `text.4xs` and the control heights with their `-plus` steps |
| `docs/tones.md` | The marketing card tones (`cocoa`, `copper`, `sand`, `olive`), the strong band and the dark band, with their measured contrast |
| `docs/illustration.md` | The stage behind a hero illustration and the colours an illustration is drawn with, with their measured contrast |
| `docs/breakpoints.md` | The four viewport width steps (`breakpoint.xs` to `breakpoint.lg`) and why CSS keeps the width as a literal |
| `scripts/build.mjs` | Builds `tokens/web/`, `tokens/native/` and `tokens/email/` from `tokens.json` |
| `scripts/check-contrast.mjs` | The contrast gate: every text and icon pair on glass against the worst backdrop, in CI |
| `scripts/rc-check.mjs` | The release-candidate check: Meridian and Glamor each take a candidate tag and run their own `--check`, one line each |
| `tests/` | Checks aliases, names, and that exports are up to date |

## Status

`tokens.json` is DTCG, copied from Meridian's generated `tokens.json` on 2026-11-18. Komando-only tokens (`term-*`, `ansi-*`, `tint-*`) live in `komando-apps/design/tokens.json`. 
## Build

Needs Node 20 or newer. No dependencies.

```bash
npm run build   # write tokens/web/, tokens/native/ and tokens/email/
npm test        # aliases, names, stale exports, swiftc type-check
npm run contrast  # AA for every pair on glass, light and dark
```

| Output | For | Names |
|---|---|---|
| `tokens/web/tokens.css` | Meridian | `--group-leaf`, same as Meridian's CSS |
| `tokens/web/{colors,typography,spacing,effects}.css` | Meridian sync | Same tokens, split like Meridian's `tokens/` |
| `tokens/web/tokens.js` | Meridian, scripts | `tokens["text-primary"]`, `modes.dark[...]` |
| `tokens/native/GlamorTokens.swift` | Glamor | `GlamorTokens.Color.textPrimary` (values only) |
| `tokens/email/email-tokens.json` | `@efolusi/email` (the email layout of every product) | `roles["bg-btn"].light`, `roles["bg-btn"].dark`, `size.body`, `font` |

## Ecosystem

| Repo | Role |
|---|---|
| **design-tokens** (this repo) | Shared tokens |
| [Meridian](https://github.com/efolusi/meridian) | Web design system |
| [Glamor](https://github.com/efolusi/glamor) | Native / SwiftUI design system |

See [docs/consumers.md](docs/consumers.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md). Security: [SECURITY.md](SECURITY.md).

**Minimum release age: 14 days.** A new outside dependency, or a version raise of one, is taken only when that release is at least 14 days old. This repository has no JavaScript package manager to enforce it, so it is followed by hand; a newer security fix is taken with its own note in the pull request.

## License

Apache License 2.0. See `LICENSE`.
