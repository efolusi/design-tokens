# Tokens exports

Root `../tokens.json` is the authored source.

| Path | Intended consumer |
|---|---|
| `web/` | Meridian: `tokens.css`, the same split into `colors`/`typography`/`spacing`/`effects.css`, `tokens.js` |
| `native/` | Glamor: `GlamorTokens.swift` |
| `android/` | Glamor on Jetpack Compose: `GlamorTokens.kt`, the same colours, type scale, spacing and radius as the Swift file |
| `email/` | `@efolusi/email`: `email-tokens.json`, resolved hex per email role, light and dark (DT38) |

`scripts/build.mjs` writes these files. Do not edit them by hand.
