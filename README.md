# Design Tokens

Design Tokens is the one source of colour, type, space and motion that [Meridian](https://github.com/efolusi/meridian) (web) and [Glamor](https://github.com/efolusi/glamor) (SwiftUI, for Mac, iPhone and iPad) both draw with, by [Efolusi](https://efolusi.com).

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-7A4E2B.svg)](LICENSE)

`tokens.json` is the source, in the DTCG format. A build turns it into CSS and JavaScript for the web, Swift for Apple platforms and resolved colours for email, so every surface draws from the same tokens; names follow each platform's style.

## What works today

| Output | For | Names |
|---|---|---|
| `tokens/web/tokens.css` | Meridian and any web page | `--group-leaf`, such as `--text-primary` |
| `tokens/web/{colors,typography,spacing,effects}.css` | Meridian's token sync | The same tokens, split by kind |
| `tokens/web/tokens.js` | Scripts | `tokens["text-primary"]`, `modes.dark[...]` |
| `tokens/native/GlamorTokens.swift` | Glamor | `GlamorTokens.Color.textPrimary` (values only, a light and a dark value) |
| `tokens/email/email-tokens.json` | `@efolusi/email`, the email layout of Efolusi products | `roles["bg-btn"].light`, `roles["bg-btn"].dark` |

Colour tokens have a light and a dark value, and many colour roles also have an Increase contrast value. `npm run contrast` checks every text and icon pair on glass against the worst backdrop, in CI.

## Install

The newest release is v0.22.0. Each release is a Git tag; the files are in the source archive of that tag.

1. Download the archive and unpack it. This needs `curl` and `tar` only, no account:

   ```bash
   curl -L -o design-tokens-0.22.0.tar.gz https://github.com/efolusi/design-tokens/archive/refs/tags/v0.22.0.tar.gz
   tar -xzf design-tokens-0.22.0.tar.gz
   ```

   It unpacks to `design-tokens-0.22.0/`, with `tokens.json` and the built files under `tokens/`. With the [GitHub CLI](https://cli.github.com), signed in, `gh release download v0.22.0 --repo efolusi/design-tokens --archive tar.gz` fetches the same archive.

2. Copy the stylesheet into the folder your site serves, for example `public/`:

   ```bash
   cp design-tokens-0.22.0/tokens/web/tokens.css public/tokens.css
   ```

3. Load it before your own styles, and read a token:

   ```html
   <link rel="stylesheet" href="/tokens.css">
   <style>
     .note {
       color: var(--text-primary);
       background: var(--surface-card);
       border-radius: var(--radius-md);
       padding: var(--space-4);
     }
   </style>
   <p class="note">Design Tokens loaded.</p>
   ```

   The paragraph draws near-black text on a white card, with rounded corners and 16px of padding. When the system is in dark mode, the same names give light text on a dark card.

**Stay on a version.** The version is in the address, so a copy stays on it until you download another. Before you move, read the release's "What a consumer does" and "Rollback" items in [CHANGELOG.md](CHANGELOG.md). Tags ending in `-rc.N` are release candidates, not releases; the CHANGELOG says where the tags, the changelog and the releases start.

**npm.** The package is not on the npm registry (`"private": true`). The `exports` map in `package.json` names the public files for an install from the tag, `npm install github:efolusi/design-tokens#v0.22.0`; a bundler then reads `@efolusi/design-tokens/tokens.css`.

**Other platforms.** An Apple app takes the tokens through Glamor, which wraps `GlamorTokens.swift` (values only) in SwiftUI types; the steps are in [docs/consumers.md](docs/consumers.md#in-an-apple-app). A mail layout copies `tokens/email/email-tokens.json`. Meridian and Glamor pin a tag and re-vendor from it; the name of a token on each platform and the selectors of each mode are in [docs/consumers.md](docs/consumers.md).

The same token in Swift is `GlamorTokens.Color.textPrimary`; the rule that maps one name to the other is in [docs/consumers.md](docs/consumers.md#names).

## Build and check

Needs Node 20 or newer. No dependencies.

```bash
npm run build     # write tokens/web/, tokens/native/, tokens/email/ and the token list in docs/
npm test          # aliases, names, stale exports, Swift type-check (needs swiftc)
npm run contrast  # every pair on glass, light and dark
```

## Documentation

- [docs/tokens.md](docs/tokens.md): every token, its value and use, and the [palette](docs/tokens.md#palette)
- [docs/README.md](docs/README.md): every token group and its rules
- [ARCHITECTURE.md](ARCHITECTURE.md): how the source, the build and the consumers fit together
- [CHANGELOG.md](CHANGELOG.md): what each release changed and what a consumer does
- [efolusi.com](https://efolusi.com): every Efolusi product

## Contributing and security

[CONTRIBUTING.md](CONTRIBUTING.md) says how to change a token. Report a vulnerability privately, as [SECURITY.md](SECURITY.md) says; never in a public issue. Questions: [SUPPORT.md](SUPPORT.md).

**Minimum release age: 14 days.** A new outside dependency, or a version raise of one, is taken only when that release is at least 14 days old. This repository has no JavaScript package manager to enforce it, so it is followed by hand; a newer security fix is taken with its own note in the pull request.

## Licence

Apache License 2.0. See [LICENSE](LICENSE).
