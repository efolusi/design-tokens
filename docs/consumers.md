# Consumers

How Meridian, Glamor and the email package use this repo.

| Consumer | Runtime | Vendors | Pin and check |
|---|---|---|---|
| [Meridian](https://github.com/efolusi/meridian) | CSS, React, CDN / npm | `tokens.json`, `tokens/web/*.css` | `tokens/design-tokens.lock.json`; `scripts/sync_tokens.mjs --check` (upstream in CI) |
| [Glamor](https://github.com/efolusi/glamor) | SwiftUI | `tokens/native/GlamorTokens.swift` | `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh`; `--check` |
| `@efolusi/email` (sso-cloud `packages/email`, shared by every -cloud product) | Node, TypeScript; emails cannot read CSS variables | `tokens/email/email-tokens.json` | The tag it was copied from, written beside the file; a test in that package compares the copy to the tag (MD194) |

## Shared rules

- Same token **names** and **roles** on web and native.
- Theme and density may change values; they should not invent parallel names for the same job.
- Product-only tokens stay out of this repo until a second product needs them.

## Releasing a new version

Web and native tokens stay identical only if both consumers move together:

1. Set `version` in `package.json` and the top `CHANGELOG.md` heading to the same `vX.Y.Z - YYYY-MM-DD` (`npm test` checks this).
2. Merge to main once `checks` is green.
3. Release candidate: run both consumer checks against the merge commit (see [Release candidate](#release-candidate)). Fix on main and repeat while either check fails.
4. Tag the same merge commit `vX.Y.Z` and publish a release whose title is the tag, `vX.Y.Z`, and nothing else. Check it with `gh release list`.
5. Re-vendor it in Meridian (`node scripts/sync_tokens.mjs <tag>`) and in Glamor (set `TOKENS_VERSION` and `TOKENS_COMMIT`, run `scripts/vendor-tokens.sh`), to the same tag.
6. Neither Meridian nor Glamor releases while it pins a different design-tokens version than the other.

### Release candidate

Both consumer checks compare against a tag, not a branch, so the candidate is an annotated tag, `vX.Y.Z-rc.N`, on the merge commit, pushed and never published as a release (Glamor resolves the tag with `^{}`, which a lightweight tag fails). Run each check in a throwaway worktree of the consumer, so nothing of the consumer's main changes:

| Consumer | Take the candidate | Then run |
|---|---|---|
| Meridian | `node scripts/sync_tokens.mjs vX.Y.Z-rc.N` | `node scripts/sync_tokens.mjs --check`, then Meridian's own test run on the new CSS |
| Glamor | set `TOKENS_VERSION` to `vX.Y.Z-rc.N` and `TOKENS_COMMIT` to the merge commit, run `scripts/vendor-tokens.sh` | `scripts/vendor-tokens.sh --check`, then Glamor's own build and tests on the new Swift |

Pass when both checks and both consumer runs are green. A token rename or removal that the consumer still uses fails here, before the final tag, so the fix is a new commit on main and a new `-rc.N`. The final tag goes on the same commit the candidate passed on.

This is text, not a script in this repo: both checks need a consumer checkout and the network, and Glamor's is bash, so a script here would not run on every system. Meridian's `--check` already runs against its own pinned tag in its CI; this step is the one that tests the next tag.

A release that renames a token (0.4.0 renamed `dur.med`, `ease.out`, `ease.in-out` and `ease.spring`) lists every old and new name in its CHANGELOG and in [motion.md](motion.md); the consumer updates its callers in its own change, with no alias.

## Format

Root `tokens.json` is DTCG (`$value`, `$type`, aliases as `{group.leaf}`, modes in `$extensions`). It was copied from Meridian on 2026-11-18. Glamor's names (`window`, `panel`, `text2`, …) still need a mapping to these roles.

## Names

One token, one name per platform, derived by `scripts/build.mjs`:

| `tokens.json` path | CSS (Meridian) | Swift (Glamor) |
|---|---|---|
| `text.primary` | `--text-primary` | `GlamorTokens.Color.textPrimary` |
| `accent._` | `--accent` | `GlamorTokens.Color.accent` |
| `control.h-sm` | `--control-h-sm` | `GlamorTokens.Length.controlHSm` |
| `sand.25` | `--sand-25` | `GlamorTokens.Color.sand25` |

Swift groups by kind: `Color` (light/dark pair), `Length` (points), `Compact` (compact-density lengths), `Number`, `Em`, `Duration` (seconds), `Curve`. A number that differs in dark gets a second constant with `Dark` appended (`materialThickDark`). Values written as CSS math (`calc`, `min`, `max`, the glass material) stay live in CSS and are evaluated to numbers in `tokens.js` and Swift. Font stacks and box-shadows are web-only and not in Swift. A token can also be marked web-only in `tokens.json` (`"web-only": true` in its extension); none is today. The motion scale, its reduced-motion rule and the 0.4.0 renames are in [motion.md](motion.md). The font size steps and control heights are in [sizes.md](sizes.md).

## Modes

| Mode | Web | Swift |
|---|---|---|
| `dark` | `[data-theme="dark"]`, and `@media (prefers-color-scheme:dark)` unless `data-theme="light"`; sets `color-scheme` and `::selection` | `ColorPair.dark` |
| `compact` | `[data-density="compact"]` | `GlamorTokens.Compact` |
| `coarse` | `@media (pointer: coarse)` on `:root` and `[data-density="compact"]` | not emitted; touch devices use `GlamorTokens.Length.tapMin` |
| `increased` | `@media (prefers-contrast: more)` on `:root` and `[data-theme="light"]` | `ColorPair.increasedLight` |
| `increased-dark` | the same, on both dark selectors | `ColorPair.increasedDark` |
| `reduced-motion` | `@media (prefers-reduced-motion:reduce)` on `:root`, in `effects.css` only | not emitted; Glamor's `MotionToken.animation(reduceMotion:)` applies the rule |
| `reduced-transparency` | `@media (prefers-reduced-transparency: reduce)` on `:root`, `[data-theme="light"]` and `[data-theme="dark"]`: every material solid | not emitted; Glamor reads `accessibilityReduceTransparency` |
| `no-backdrop` | `@supports not (backdrop-filter: blur(1px))` on `:root`, `[data-theme="light"]` and `[data-theme="dark"]`: every material solid | not emitted |

The blocks for each mode live in root `$extensions."com.efolusi.meridian".modes`; a block has a `selector` and optionally a `media` or a `supports` condition. An alias whose target changes in a mode (`status.success.bg` is `{success.100}`, which turns dark) is declared again in that mode's block, so a nested `[data-theme="dark"]` subtree inside a light page resolves it to the dark value. `color-scheme` and `::selection` are fixed extras there, not tokens, and go only into the CSS files that hold colors.

A token with an `increased` value must also have `increased-dark`; otherwise dark screens with more contrast would get the light value. In Swift, a missing increased value falls back to the normal one (`increased-dark` falls back to `dark`).

Product themes, such as Komando's grey palette, live in the product repo as an override file with the same role names and only values. This repo holds one Efolusi default.
