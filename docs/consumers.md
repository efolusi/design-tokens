# Consumers

How Meridian, Glamor and the email package use this repo.

| Consumer | Runtime | Vendors | Pin and check |
|---|---|---|---|
| [Meridian](https://github.com/efolusi/meridian) | CSS, React, CDN / npm | `tokens.json`, `tokens/web/*.css` | `tokens/design-tokens.lock.json`; `scripts/sync_tokens.mjs --check` (upstream in CI) |
| [Glamor](https://github.com/efolusi/glamor) | SwiftUI | `tokens/native/GlamorTokens.swift` | `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh`; `--check` |
| `@efolusi/email` (sso-cloud `packages/email`, shared by every -cloud product) | Node, TypeScript; emails cannot read CSS variables | `tokens/email/email-tokens.json` | The tag it was copied from, written beside the file; a test in that package will compare the copy to the tag (MD194) |

## Shared rules

- Same token **names** and **roles** on web and native.
- Theme and density may change values; they should not invent parallel names for the same job.
- Product-only tokens stay out of this repo until a second product needs them.

## Releasing a new version

Web and native tokens stay identical only if both consumers move together:

1. Set `version` in `package.json` and the top `CHANGELOG.md` heading to the same `vX.Y.Z - YYYY-MM-DD` (`npm test` checks this).
2. Merge to main once `checks` is green.
3. Release candidate: push the annotated tag `vX.Y.Z-rc.N` on the merge commit; CI runs both consumer checks (see [Release candidate](#release-candidate)). Fix on main and repeat while either check fails.
4. Run `node scripts/release.mjs` on main: it checks the version, the branch, the tree, the tests and `build.mjs --check`, then prints the commands. Tag the same merge commit `vX.Y.Z` with them and publish a release whose title is the tag, `vX.Y.Z`, and nothing else. Check it with `gh release list`.
5. Re-vendor it in Meridian (`node scripts/sync_tokens.mjs <tag>`) and in Glamor (set `TOKENS_VERSION` and `TOKENS_COMMIT`, run `scripts/vendor-tokens.sh`), to the same tag.
6. Neither Meridian nor Glamor releases while it pins a different design-tokens version than the other.

### Release candidate

Both consumer checks compare against a tag, not a branch, so the candidate is an annotated tag, `vX.Y.Z-rc.N`, on the merge commit, pushed and never published as a release (Glamor resolves the tag with `^{}`, which a lightweight tag fails). Run each check in a throwaway worktree of the consumer, so nothing of the consumer's main changes:

| Consumer | Take the candidate | Then run |
|---|---|---|
| Meridian | `node scripts/sync_tokens.mjs vX.Y.Z-rc.N` | `node scripts/sync_tokens.mjs --check`, then Meridian's own test run on the new CSS |
| Glamor | set `TOKENS_VERSION` to `vX.Y.Z-rc.N` and `TOKENS_COMMIT` to the merge commit, run `scripts/vendor-tokens.sh` | `scripts/vendor-tokens.sh --check`, then Glamor's own build and tests on the new Swift |

Pass when both checks and both consumer runs are green. A token rename or removal that the consumer still uses fails here, before the final tag, so the fix is a new commit on main and a new `-rc.N`. The final tag goes on the same commit the candidate passed on.

`node scripts/rc-check.mjs vX.Y.Z-rc.N --meridian <path> --glamor <path>` runs the table above for you (DT29). It takes the candidate tag from this checkout (it must be annotated: a lightweight tag is refused), copies each consumer checkout to a throwaway folder, lets the consumer take the candidate there, runs its own `--check`, and prints one line per consumer:

```
Meridian  PASS  sync_tokens.mjs --check on v0.11.0-rc.1 (pinned v0.10.0)
Glamor    FAIL  taking v0.11.0-rc.1: fatal: path 'tokens/native/GlamorTokens.swift' does not exist in '...'
```

Exit 0 when both pass, 1 when one fails, 2 when it refuses (a missing checkout path, a checkout without its script, a tag that is missing or lightweight; the reason is on stderr). It needs no network: the consumers' `git ls-remote`, `git clone` and `curl` calls are pointed at this checkout, and the consumer checkouts are never changed. Glamor's script is bash, so it runs on macOS and Linux. It does not run the consumers' own builds and tests: those stay the second half of the pass rule above.

CI runs it. [`.github/workflows/rc-check.yml`](../.github/workflows/rc-check.yml) starts on every pushed tag that matches `v*-rc.*` (or by hand from the Actions tab with the tag as input). It checks out this repo with all tags, checks out `efolusi/meridian` and `efolusi/glamor` (both public, so the default read token is enough and the workflow uses no secret), and runs `node scripts/rc-check.mjs "$tag" --meridian meridian --glamor glamor` on `ubuntu-latest`. It has `contents: read`, keeps no credentials and pushes nothing. A red run is a failed candidate: fix on main and push a new `-rc.N`.

What CI does not cover (DT29 stays open for these):

- Meridian's and Glamor's own test and build runs on the new CSS and Swift. Run them by hand in the throwaway worktree: they are the second half of the pass rule above.
- A tag that CI never saw. A lightweight tag is refused with exit 2, so the run goes red; check the tag with `git cat-file -t refs/tags/vX.Y.Z-rc.N` before pushing.
- The first real run. The workflow was checked with `actionlint` and `zizmor --offline` only; it has not run on a pushed tag yet, so the first `-rc` tag is also its test.
- A consumer that goes private: its checkout would then need a token that can read it, and that secret is the owner's decision.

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
| `tone.band-dark.on-action` | `--tone-band-dark-on-action` | `GlamorTokens.Color.toneBandDarkOnAction` |

Swift groups by kind: `Color` (light/dark pair), `Length` (points), `Compact` (compact-density lengths), `Number`, `Em`, `Duration` (seconds), `Curve`. A number that differs in dark gets a second constant with `Dark` appended (`materialThickDark`). Values written as CSS math (`calc`, `min`, `max`, the glass material) stay live in CSS and are evaluated to numbers in `tokens.js` and Swift. Font stacks and box-shadows are web-only and not in Swift. A token can also be marked web-only in `tokens.json` (`"web-only": true` in its extension); `dur.hover`, `dur.indicator`, `motion.lift`, `motion.press` and `motion.press-page` are, because a native hover is instant, native has no travelling marker, and native presses and lifts with a colour. The motion scale, its reduced-motion rule and the 0.4.0 renames are in [motion.md](motion.md). The font size steps, control heights and the steps for product pages are in [sizes.md](sizes.md).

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

## The accent family

A product site that sets only `--accent` gets a matching accent family on the web. Each member below is a relative colour of the accent, `oklch(from var(--accent) L calc(c * K) calc(h + N))`: a fixed lightness (or the accent's own, one step up or down for hover and pressed), a share of its chroma and a hue turn. The turn is at most 18 degrees; the drawn hue stays within 20 degrees of the accent. Light and dark have their own values:

`--accent-hover`, `--accent-active`, `--accent-subtle`, `--accent-subtle-border`, `--accent-subtle-fg`, `--accent-edge`, `--accent-warm`, `--accent-soft`, `--accent-text`, `--focus-ring-color`, `--illustration-accent-top`, `--illustration-accent-left`, `--illustration-accent-right`.

```css
:root { --accent: #928409; }
```

- Set `--accent` on `:root`, where the family is declared. A custom property is computed where it is declared, so an `--accent` set on a lower element does not re-derive the family there.
- Because the lightness is fixed, the contrast of the family does not depend on the accent: `tests/accent-family.test.mjs` checks the copper, an olive, a teal and a vivid blue (`#0055FF`) for hue (within 20 degrees), subtle text (4.5:1), accent text on the page, card, panel, sunken and subtle grounds (4.5:1), the focus ring (3:1) and the subtle border (at least `--border-default` on the page).
- A selected row must not read as a success verdict. In light, `--accent-subtle` and `--accent-subtle-border` turn the hue by `18 - clamp(0, h - 99, 18) + clamp(0, h - 148, 18)` degrees (17 and `h - 100` for the border): the full turn for most accents, shrinking to 0 as the accent's hue nears 117 degrees and growing back above 148, so the tint stays 30 degrees or more from the success hue. Dark turns away from green already (-4 and -3). The test checks the 30-degree gap for every sample accent in light and dark, and reports the gap to warning, danger and info and the tint's chroma without gating them.
- An accent whose own hue lies between about 118 and 183 degrees is green: its selection tint cannot keep 30 degrees from success. In light the limit is about 165 (above 148 the tint sits at `2h - 148`); dark turns -4, so it holds the band up to about 183. Choose another accent, or give the selected row another cue.
- With the Efolusi copper every value is within deltaE OK 2 of the approved look (the same test).
- `--accent-contrast` (the label on the fill) is not derived: check it on your accent, or set it too.
- The Increase contrast values of `--accent-edge` stay fixed.
- Relative colour needs Chrome 119, Safari 18 or Firefox 128 or later. Each block writes the resolved copper hex first and the relative form again inside `@supports (color: oklch(from red l c h))`, so an older browser draws the Efolusi copper family instead of nothing.
- Swift (`GlamorTokens.swift`), `tokens.js` and `tokens/email/email-tokens.json` cannot use relative colour: they hold the resolved values for the Efolusi copper. The build resolves the form the way a browser does, clipping a channel that leaves sRGB.

Product themes, such as Komando's grey palette, live in the product repo as an override file with the same role names and only values. This repo holds one Efolusi default.
