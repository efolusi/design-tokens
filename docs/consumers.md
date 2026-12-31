# Consumers

How to read the tokens on each platform: the name rule, the modes and the accent family. The steps to make a release are in [releasing.md](releasing.md).

## Use the tokens in your own project

Any web page can load `tokens/web/tokens.css` and read the custom properties; the README's [Install](../README.md#install) section shows the download, the pin and the link tag. Read the sections below for the name of a token on your platform and the selectors of each mode. An Apple app takes them through Glamor ([In an Apple app](#in-an-apple-app)). A mail layout copies `tokens/email/email-tokens.json`.

Every token with its value is in [tokens.md](tokens.md).

## In an Apple app

Use [Glamor](https://github.com/efolusi/glamor), not the Swift file of this repo. Glamor is a Swift package that already holds `GlamorTokens.swift` at a pinned tag and gives you SwiftUI colours that follow dark mode and Increase Contrast, spacing, type and components. Its README, "Use it", has the steps: add the package, `import Glamor`, and read `G.text`, `G.window` or `G.Space.s24`.

Take the file itself only when the app cannot use Glamor (it needs macOS 15 or iOS 18). It holds plain numbers and imports nothing, so you write the step to SwiftUI yourself:

1. Copy `tokens/native/GlamorTokens.swift` from a [release tag](../README.md#install) into your app target. Do not edit it; replace it when you move to another tag.
2. Add this beside it. It picks one of the four values of a colour:

   ```swift
   import SwiftUI

   extension GlamorTokens.ColorPair {
       func color(_ scheme: ColorScheme, _ contrast: ColorSchemeContrast) -> SwiftUI.Color {
           let high = contrast == .increased
           let c = scheme == .dark ? (high ? increasedDark : dark) : (high ? increasedLight : light)
           return SwiftUI.Color(.sRGB, red: c.red, green: c.green, blue: c.blue, opacity: c.alpha)
       }
   }
   ```

3. Read a token in a view:

   ```swift
   struct Note: View {
       @Environment(\.colorScheme) private var scheme
       @Environment(\.colorSchemeContrast) private var contrast

       var body: some View {
           Text("Design Tokens loaded.")
               .foregroundStyle(GlamorTokens.Color.textPrimary.color(scheme, contrast))
               .padding(CGFloat(GlamorTokens.Length.space4))
               .background(GlamorTokens.Color.surfaceCard.color(scheme, contrast))
       }
   }
   ```

Lengths are points and durations are seconds. A `Bezier` goes into `Animation.timingCurve(_:_:_:_:duration:)`. Reduce Motion and Reduce Transparency are yours to apply; the file has no values for them (see [Modes](#modes)).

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
- Because the lightness is fixed, the contrast of the family does not depend on the accent: `tests/accent-family.test.mjs` checks the copper, an olive, a teal and a vivid blue (`#0055FF`) for hue (within 20 degrees), subtle text (4.5:1), accent text on the page, card, panel, sunken and subtle grounds (4.5:1, also in both Increase contrast modes), the focus ring (3:1) and the subtle border (at least `--border-default` on the page).
- A selected row must not read as a success verdict. In light, `--accent-subtle` and `--accent-subtle-border` turn the hue by `18 - clamp(0, h - 99, 18) + clamp(0, h - 148, 18)` degrees (17 and `h - 100` for the border): the full turn for most accents, shrinking to 0 as the accent's hue nears 117 degrees and growing back above 148, so the tint stays 30 degrees or more from the success hue. Dark turns away from green already (-4 and -3). The test checks the 30-degree gap for every sample accent in light and dark, and reports the gap to warning, danger and info and the tint's chroma without gating them.
- An accent whose own hue lies between about 118 and 183 degrees is green: its selection tint cannot keep 30 degrees from success. In light the limit is about 165 (above 148 the tint sits at `2h - 148`); dark turns -4, so it holds the band up to about 183. Choose another accent, or give the selected row another cue.
- With the Efolusi copper every value is within deltaE OK 2 of the approved look (the same test).
- `--accent-contrast` (the label on the fill) is not derived: check it on your accent, or set it too.
- With Increase contrast `--accent-edge` follows the accent too: lightness 0.36 in light and 0.885 in dark, 3:1 or more on the page, card, raised card, sunken, track and border for each sample accent. The dark value holds for any hue up to an OKLCH chroma of 0.2; a stronger pink or magenta can fall to 2.8:1 on the border, so measure it or set `--accent-edge` yourself.
- Relative colour needs Chrome 119, Safari 18 or Firefox 128 or later. Each block writes the resolved copper hex first and the relative form again inside `@supports (color: oklch(from red l c h))`, so an older browser draws the Efolusi copper family instead of nothing.
- Swift (`GlamorTokens.swift`), `tokens.js` and `tokens/email/email-tokens.json` cannot use relative colour: they hold the resolved values for the Efolusi copper. The build resolves the form the way a browser does, clipping a channel that leaves sRGB.

Product themes, such as Komando's grey palette, live in the product repo as an override file with the same role names and only values. This repo holds one Efolusi default.
## Format

Root `tokens.json` is DTCG (`$value`, `$type`, aliases as `{group.leaf}`, modes in `$extensions`). It was copied from Meridian on 2026-11-18. Glamor's names (`window`, `panel`, `text2`, …) still need a mapping to these roles.

## Shared rules

- Same token **names** and **roles** on web and native.
- Theme and density may change values; they should not invent parallel names for the same job.
- Product-only tokens stay out of this repo until a second product needs them.

## The three consumers

Meridian, Glamor and the email package pin one tag each and copy the built files from it.

| Consumer | Runtime | Vendors | Pin and check |
|---|---|---|---|
| [Meridian](https://github.com/efolusi/meridian) | CSS, React, CDN / npm | `tokens.json`, `tokens/web/*.css` | `tokens/design-tokens.lock.json`; `scripts/sync_tokens.mjs --check` (upstream in CI) |
| [Glamor](https://github.com/efolusi/glamor) | SwiftUI | `tokens/native/GlamorTokens.swift` | `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh`; `--check` |
| `@efolusi/email` (sso-cloud `packages/email`, shared by every -cloud product) | Node, TypeScript; emails cannot read CSS variables | `tokens/email/email-tokens.json` | The tag it was copied from, written beside the file; a test in that package will compare the copy to the tag |

A release that renames a token (0.4.0 renamed `dur.med`, `ease.out`, `ease.in-out` and `ease.spring`) lists every old and new name in its CHANGELOG (`scripts/release.mjs` checks this); the consumer updates its callers in its own change, with no alias.
