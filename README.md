# Design Tokens

Design Tokens is the one source of colour, type, space and motion that [Meridian](https://github.com/efolusi/meridian) (web) and [Glamor](https://github.com/efolusi/glamor) (Mac, iPhone and iPad) both draw with, by [Efolusi](https://efolusi.com).

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-7A4E2B.svg)](LICENSE)

`tokens.json` is the source, in the DTCG format. A build turns it into CSS and JavaScript for the web, Swift for Apple platforms, Kotlin for Jetpack Compose and resolved colours for email, so every surface draws from the same tokens; names follow each platform's style.

## What works today

| Output | For | Names |
|---|---|---|
| `tokens/web/tokens.css` | Meridian and any web page | `--group-leaf`, such as `--text-primary` |
| `tokens/web/{colors,typography,spacing,effects}.css` | Meridian's token sync | The same tokens, split by kind |
| `tokens/web/tokens.js` | Scripts | `tokens["text-primary"]`, `modes.dark[...]` |
| `tokens/native/GlamorTokens.swift` | Glamor | `GlamorTokens.Color.textPrimary` (values only, a light and a dark value) |
| `tokens/android/GlamorTokens.kt` | Jetpack Compose (Android, desktop) | `GlamorTokens.LightColors.textPrimary`, `GlamorTokens.Spacing.space4` (light and dark colours, type scale, spacing, radius) |
| `tokens/email/email-tokens.json` | `@efolusi/email`, the email layout of Efolusi products | `roles["bg-btn"].light`, `roles["bg-btn"].dark` |

Colour tokens have a light and a dark value, and many colour roles also have an Increase contrast value. `npm run contrast` checks every text and icon pair on glass against the worst backdrop, in CI.

## Install

Releases are tags. Take the newest one with the GitHub CLI:

```bash
gh release download --repo efolusi/design-tokens --archive tar.gz
```

The archive holds `tokens.json` and the built files under `tokens/`. Meridian and Glamor pin a tag and re-vendor from it; how they do that is in [docs/consumers.md](docs/consumers.md).

## Example

Read a token in CSS after loading `tokens/web/tokens.css`:

```css
.note {
  color: var(--text-primary);
  background: var(--surface-card);
  border-radius: var(--radius-md);
}
```

The same token in Swift is `GlamorTokens.Color.textPrimary`, and in Kotlin `GlamorTokens.LightColors.textPrimary` and `GlamorTokens.DarkColors.textPrimary`; the rule that maps one name to the other is in [docs/consumers.md](docs/consumers.md#names).

## Build and check

Needs Node 20 or newer. No dependencies.

```bash
npm run build     # write tokens/web/, tokens/native/, tokens/android/ and tokens/email/
npm test          # aliases, names, stale exports, Swift type-check (needs swiftc)
npm run contrast  # every pair on glass, light and dark
```

## Documentation

- [docs/README.md](docs/README.md): every token group and its rules
- [ARCHITECTURE.md](ARCHITECTURE.md): how the source, the build and the consumers fit together
- [CHANGELOG.md](CHANGELOG.md): what each release changed and what a consumer does
- [efolusi.com](https://efolusi.com): every Efolusi product

## Contributing and security

[CONTRIBUTING.md](CONTRIBUTING.md) says how to change a token. Report a vulnerability privately, as [SECURITY.md](SECURITY.md) says; never in a public issue. Questions: [SUPPORT.md](SUPPORT.md).

**Minimum release age: 14 days.** A new outside dependency, or a version raise of one, is taken only when that release is at least 14 days old. This repository has no JavaScript package manager to enforce it, so it is followed by hand; a newer security fix is taken with its own note in the pull request.

## Licence

Apache License 2.0. See [LICENSE](LICENSE).
