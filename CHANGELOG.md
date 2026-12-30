# Changelog

Releases are tags on this repo. Consumers re-vendor to the same tag (see [docs/consumers.md](docs/consumers.md)).

- **Dates** are the day the tag was made in Western Indonesia Time (UTC+7). GitHub shows a release in UTC, so a release made before 07:00 WIB shows the day before there (v0.20.0: 2026-12-29 here, 2026-12-28 19:57 UTC on GitHub).
- **Where the history starts**: the tags start at v0.0.1, this changelog at v0.4.0 and the GitHub releases at v0.6.0. For v0.0.1 to v0.3.0 read the commits of the tag; v0.4.0 and v0.5.0 are described here but have no release page.
- **Tags ending in `-rc.N`** (such as `v0.21.0-rc.1`) are release candidates: the tag the consumer checks run on before the release. They are not releases (`v0.21.0-rc.1` shows on the Releases page as a pre-release), and nothing should pin one.

## v0.22.0 - 2026-12-30

Semver level: MINOR (no token is added, renamed, removed or changed in value; the release check gains two rules and the docs change).

- **Install without the GitHub CLI** ([README](README.md#install)): download the tag's source archive with `curl` and `tar`, no account; `gh release download` stays as the second way. The README also says how to load and pin a release.
- **npm wording**: the README says the package is not on the npm registry (`"private": true`) and installs from the tag with `npm install github:efolusi/design-tokens#vX.Y.Z`.
- **The chrome glass rule** ([docs/glass.md](docs/glass.md)) now names what the contrast gate checks on a bar: `text.primary`, `text.muted` and the status text sit on chrome glass; `text.secondary` sits on regular and thick glass, and on clear glass inside a bar. `tests/warm-glass.test.mjs` fails when the rule and the gate disagree.
- **Release notes**: v0.18.0 to v0.21.0 gain their "What a consumer does" and "Rollback" items. The CHANGELOG opens with notes on dates (Western Indonesia Time, so GitHub can show the day before), where the history starts, and `-rc.N` tags.
- **Release steps** move from `docs/consumers.md` to [docs/releasing.md](docs/releasing.md). `scripts/release.mjs` and `tests/release.test.mjs` now refuse a release whose README Install section names another version, or whose CHANGELOG section lacks "What a consumer does" or "Rollback".
- **Older tone values** ([docs/tones.md](docs/tones.md#the-older-tones)): `tone.peach`, `tone.band` and `tone.amber` get a table of what each points at and its light and dark hex; `tests/docs-tables.test.mjs` checks it against `tokens.json`. `docs/status.md` names v0.5.0 as the release that brought `info`.
- **Support**: a usage question has its own issue form (`.github/ISSUE_TEMPLATE/question.md`).
- **SwiftUI wording**: Glamor is named as SwiftUI for Mac, iPhone and iPad (`package.json` description and docs).
- **Comments and descriptions** name work in words instead of internal ids, in docs, tests, scripts, the CHANGELOG and three `$description` texts in `tokens.json`; No value or built file changes.
- **What a consumer does**: nothing. No token value, name or built file changes, so Meridian, Glamor and `tokens/email/email-tokens.json` stay as they are on v0.21.0. A consumer may re-vendor to v0.22.0 to keep its pin on the newest tag: Meridian `node scripts/sync_tokens.mjs v0.22.0`, then `--check` (no diff); Glamor: set `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh` and run it (`GlamorTokens.swift` does not change).
- **Rollback**: pin v0.21.0 again; the tokens are the same, only the docs and the release check go back.

## v0.21.0 - 2026-12-30

Semver level: MINOR (18 tokens added; no token is renamed, removed or changed in value).

- **`severity.<level>.<part>`** ([docs/severity.md](docs/severity.md)): six levels (`critical`, `high`, `medium`, `low`, `info`, `unrated`), each with `solid` (a mark), `bg` and `text` (a chip), in light, dark and both Increase contrast modes. CSS `--severity-critical-solid`, Swift `severityCriticalSolid`, and `tokens.js`. The email file leaves them out (its size budget).
- **Tests**: `tests/severity.test.mjs` fails when a solid drops below 3:1 on the page, card or sunken ground (4.5:1 in Increase contrast, and never below its base mode), when chip text drops below 4.5:1 on its ground or the card (7:1 in Increase contrast), when two solids come closer than 8 in normal vision or 4 under protan, deutan or tritan simulation, or when a chip ground comes within 4 of `accent.subtle` for any of the four sample accents.
- **Tests**: the colour-vision simulation and OKLab distance move from `tests/category-terminal.test.mjs` to `tests/cvd.mjs`, shared by both tests. No check changes.
- **Tests**: the `tokens.css` size limit rises from 35400 to 44700 bytes (37216 measured with the severity colours, plus 20%, rounded up to 100, the rule in `tests/budget.test.mjs`).
- **What a consumer does**: nothing until it reads a severity colour. Re-vendor to v0.21.0 to read them: Meridian `node scripts/sync_tokens.mjs v0.21.0`, then `--check` (18 new custom properties, no value changes); Glamor: set `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh` and run it (`GlamorTokens.swift` gains the `severity*` constants; no existing constant changes). `tokens/email/email-tokens.json` does not change.
- **Rollback**: pin v0.20.0 again; the severity colours are then gone, and nothing else changes.

## v0.20.0 - 2026-12-29

Semver level: MINOR (no token is added, renamed or removed, but three status values move in every output, so every consumer draws success and warning text a little darker. The selection tint change alone would be a PATCH: no copper value moves).

- **The selection tint keeps away from success green** ([docs/consumers.md](docs/consumers.md#the-accent-family)). In light, `accent.subtle` and `accent.subtle-border` turn the hue by `18 - clamp(0, h - 99, 18) + clamp(0, h - 148, 18)` (17 and `h - 100` for the border), so the turn shrinks to 0 near the success hue. With an olive `--accent: #3C4110`, the light tint is `#E9EDDA` (was `#E4EEDD`, a mint 16 degrees from success) and its border `#D3DAB9` (was `#CBDCBE`). Copper, teal and blue keep every byte.
- **Status text reads 4.5:1 on a selected row.** Success and warning text measured 4.13 to 4.44:1 on `accent.subtle` in light (copper success 4.37:1). Their lightness drops, hue held (success goes further, so it stays apart from `category.1` under tritan simulation): `success.600` light `#2F7A40` -> `#1E6E32`, its Increase contrast `#2D753D` -> `#1A6B2F`, `warning.600` light `#B05109` -> `#A84A00`. This moves `status.success.text`, `status.success.solid`, `status.warning.text` and `status.warning.solid` with them. Dark, danger and info do not change.
- **Build**: the relative colour resolver reads `clamp(0, h - X, N)` terms in the hue turn.
- **Tests**: `tests/accent-family.test.mjs` fails when the selection tint or its border comes within 30 degrees of a success token, for the copper, an olive, a teal and a vivid blue in light and dark, and names a green accent that cannot pass. The gaps to warning, danger and info, and the tint's chroma, are reported. A second check fails when any status text drops below 4.5:1 on the selection tint, for every sample accent in light, dark and both Increase contrast modes.
- **What a consumer does**: re-vendor to v0.20.0. Success and warning text, and the success and warning solids, draw a little darker in light; a reference picture that shows them is taken again. Meridian: `node scripts/sync_tokens.mjs v0.20.0`, then `--check`. Glamor: set `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh` and run it; the light values of `success600`, `warning600`, `statusSuccessText`, `statusSuccessSolid`, `statusWarningText` and `statusWarningSolid` change. `@efolusi/email`: copy `tokens/email/email-tokens.json` again (its success and warning roles change in light).
- **Rollback**: pin v0.19.0 again; `success.600` and `warning.600` light return to their lighter values and the olive light selection tint to `#E4EEDD`.

## v0.19.0 - 2026-12-28

Semver level: MINOR (one token added; no token is renamed, removed or changed in value).

- **`accent.text`** (`--accent-text`, Swift `accentText`): an accent-coloured word that is not a link. The accent's hue and chroma at a fixed lightness, `oklch(from var(--accent) 0.52 c h)` in light and `0.78` in dark, so it keeps 4.5:1 on the page, card, panel, sunken and subtle grounds for any accent. With the copper: `#925934` light, `#E7A780` dark. The plain `--accent` (about 2.6:1 on white) stays a fill. Links stay `text.link`.
- **Tests**: `tests/contrast.test.mjs` and `tests/accent-family.test.mjs` fail when `accent.text` drops below 4.5:1 in light or dark, for the copper, an olive, a teal and a vivid blue.
- **What a consumer does**: nothing until it reads `accent.text`. Re-vendor to v0.19.0 to read it: Meridian `node scripts/sync_tokens.mjs v0.19.0`, then `--check` (one new custom property, no value changes); Glamor: set `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh` and run it (`GlamorTokens.swift` gains `accentText`; no existing constant changes). `tokens/email/email-tokens.json` does not change.
- **Rollback**: pin v0.18.0 again; `accent.text` (`--accent-text`, Swift `accentText`) is then gone, and nothing else changes.

## v0.18.0 - 2026-12-27

Semver level: MINOR (no token is renamed or removed; two copper values move by deltaE OK 0.82 and 1.10, and a site that sets only `--accent` now gets the family in its own hue).

- **The accent family follows `--accent`** ([docs/consumers.md](docs/consumers.md#the-accent-family)). In the web output these tokens are now relative colours of `var(--accent)`, `oklch(from var(--accent) L calc(c * K) calc(h + N))`, with their own values in light and dark: `accent.hover`, `accent.active`, `accent.subtle`, `accent.subtle-border`, `accent.subtle-fg`, `accent.edge`, `accent.warm`, `accent.soft`, `focus.ring-color`, `illustration.accent-top`, `illustration.accent-left`, `illustration.accent-right`. A site that sets only `--accent` gets the family in its own hue; before, it got Efolusi's copper. No token is renamed or removed.
- **Efolusi's look stays.** With the copper, 22 of 24 values (12 tokens, light and dark) resolve to the same hex as before; `accent.subtle` light is `#F9E7D2` (was `#F4E9D2`, deltaE OK 0.82) and `accent.subtle-border` dark is `#5D3925` (was `#5A3622`, 1.10), lifted so the dark subtle border reads at least `border.default` on the page for an olive, a teal and a vivid blue.
- **Swift, `tokens.js` and email** hold the resolved hex (the build resolves the relative colour like a browser), so only those two values change there.
- **Browser support**: relative colour needs Chrome 119, Safari 18 or Firefox 128. The CSS writes the resolved copper hex first and the relative form inside `@supports (color: oklch(from red l c h))`, so an older browser draws the copper family. The hue turn is at most 18 degrees; the drawn hue stays within 20.
- **Build**: resolving a relative colour throws when the accent is not six-digit hex, instead of writing the raw form into JS, Swift or email.
- **Release check**: the CHANGELOG may open with `## Unreleased` between tags; `scripts/release.mjs` still refuses it before a tag.
- **What a consumer does**: re-vendor to v0.18.0. Meridian: `node scripts/sync_tokens.mjs v0.18.0`, then `--check`; a product site that sets `--accent` on `:root` now gets the accent family in its own hue, so look at its hover, selected and focus states. Glamor: set `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh` and run it; only `accentSubtle` light, `accentSubtleBorder` dark and `terminalSelection` light (the same tint) change. `@efolusi/email`: copy `tokens/email/email-tokens.json` again.
- **Rollback**: pin v0.17.0 again; the accent family is then Efolusi's copper whatever `--accent` says, and the two copper values return.

## v0.17.0 - 2026-12-23

Semver level: MINOR (additions only: no token is renamed, removed or changed in value, so no consumer draws anything differently until it reads one).

- **Four lengths of the product pages** ([docs/sizes.md](docs/sizes.md), "Steps for product pages"). Each sits between two named steps:

  | Token | CSS | Swift | Value | Use |
  |---|---|---|---|---|
  | `space.1-5` | `--space-1-5` | `space15` | 6px | The gap between a badge's icon and its words |
  | `space.2-5` | `--space-2-5` | `space25` | 10px | A badge's inline padding |
  | `radius.disc` | `--radius-disc` | `radiusDisc` | 14px | The corner of the 48 px icon disc on a feature card |
  | `icon.disc` | `--icon-disc` | `iconDisc` | 22px | The icon inside that disc |

  The half steps of space are named like `space.0-5`. The disc tokens take the word `disc` that the card tones already use for the icon's ground (`tone.*.disc`), because no size word fits: `radius.md-minus` is 12 and `radius.md` 16, `icon.lg` is 20 and `icon.xl` 24.
- **The press of a page button.** `motion.press-page` is 0.96, web only like `motion.press`, and a number in `tokens.js`. `motion.press` keeps 0.98 for every control of an app screen ([docs/motion.md](docs/motion.md)).
- **No new shadow.** The primary button keeps no shadow; no raised shadow token is added.
- **Tests.** `tests/page-values.test.mjs` checks the values against the measured ones, their order between the named steps, their names in the CSS, the JS and Swift, and that `motion.press-page` is web only and `motion.press` unchanged. `tests/docs-tables.test.mjs` checks the new table in docs/sizes.md against the tokens. All failed before the change. The size limits in `tests/budget.test.mjs` hold without a change; `npm run contrast` checks the same pairs (no colour changes).
- **What a consumer does**: nothing until it reads one of the tokens. Re-vendor to v0.17.0 to read them: Meridian `node scripts/sync_tokens.mjs v0.17.0`, then `--check` (five new custom properties, no value changes); Glamor set `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh` and run it (`GlamorTokens.swift` gains `space15`, `space25`, `radiusDisc` and `iconDisc`; no existing constant changes; `motion.press-page` is web only and not in it). `tokens/email/email-tokens.json` does not change.

## v0.16.0 - 2026-12-22

Semver level: MINOR (additions only: no token is renamed, removed or changed in value, so no consumer draws anything differently until it reads one).

- **The stage.** `surface.stage` is the ground behind a large illustration at the top of a landing page: `brand.100` `#F4E9D2` in light, `#2A1D15` in dark. `text.primary`, `text.secondary`, `text.muted`, `text.link` and the focus ring hold their limits on it in all four modes; the lowest is `text.muted` at 5.01:1 in light ([docs/illustration.md](docs/illustration.md)).
- **The dark band.** `tone.band-dark`, with the slots of the strong band (`fill`, `on-fill`, `muted`, `edge`, `action`, `on-action`): a band that is dark in light and in dark, for the panel of apps or plans further down a marketing page. Its fill is `cocoa.800` in light, the cocoa card's fill, and the new step `cocoa.925` `#2A1A12` in dark, 5.0 from the cocoa card; docs/tones.md says a cocoa card never sits on it or beside it. Text holds 6.72:1 or more, the button and control edge 6.72:1 or more, and the focus ring 7.74:1 or more through its offset in light and its ring in dark ([docs/tones.md](docs/tones.md)).
- **Illustration colours.** `illustration.ink`, three faces of a plain object (`face-top`, `face-left`, `face-right`) and three of the accent object (`accent-top`, `accent-left`, `accent-right`), so an isometric drawing changes theme with the page. The plain faces have the values of `surface.card`, `border.default` and `border.strong`, written out so a border change does not repaint the drawings; the accent faces are copper and brown in both themes. The ink holds 9.42:1 or more against every plain face, the stage and the card.
- **One palette step.** `cocoa.925` `#2A1A12`, between `cocoa.900` and `cocoa.950` by lightness. Most light values point at an existing step; the light `face-top` `#FFFFFF` and `face-left` `#EDE9E1` are written as literals (the values of `surface.card` and `border.default`, see `docs/illustration.md`), as are the dark values of the stage and the plain faces, like the dark values of the other surfaces and borders.
- **The library gate knows the new pairs.** `scripts/check-contrast.mjs` checks them in all four modes (570 pairs became 638). `tests/page-surfaces.test.mjs` checks the slots, the approved values in light and dark, the contrast, the focus ring on the dark band, and that docs/tones.md names every card tone closer than 8 to the dark band. The size limits in `tests/budget.test.mjs` hold without a change.
- **Already in the tokens, not added**: the motion durations and easings ([docs/motion.md](docs/motion.md)), the shadow scale (`shadow.xs` to `shadow.xl`) and the accent hover and pressed steps (`accent.hover`, `accent.active`).
- **What a consumer does**: nothing until it reads one of the tokens. Re-vendor to v0.16.0 to read them: Meridian `node scripts/sync_tokens.mjs v0.16.0`, then `--check` (new custom properties only, no value changes); Glamor set `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh` and run it (`GlamorTokens.swift` gains `surfaceStage`, `toneBandDark*`, `illustration*` and `cocoa925`; no existing constant changes). `tokens/email/email-tokens.json` does not change.

## v0.15.0 - 2026-12-20

Semver level: MINOR (version 0.x: a released value changes and a palette step is removed with no alias). A page or view drawn with `tone.olive` looks different after the bump.

- **`tone.olive` is a green olive.** In v0.14.0 the olive card and the cocoa card were 2.7 apart in OKLab (times 100): two dark brown grounds that read as one colour at a glance, and as the same colour with red-green colour blindness. The olive fill moves from `#2E2413` to `#3C4110` and its icon disc from `sand.800` `#443D32` to `#545A2A`. Cocoa and olive are now 9.9 apart, and 10.0, 8.0 and 8.7 apart with simulated protan, deutan and tritan vision; every pair of card tones is 8 or more apart. The other olive slots keep their tokens and hold their limits in all four modes: text 8.91:1, muted text 6.91:1, the control edge 4.97:1, the icon on its disc 3.96:1 ([docs/tones.md](docs/tones.md)). Cocoa, copper, sand and the strong band do not change.
- **Palette: `olive.900` is replaced by `olive.800` and `olive.700`.** `olive.800` `#3C4110` is the fill and `olive.700` `#545A2A` the disc, numbered by lightness like `sand.800` and `sand.700`. `olive.900` (`--olive-900`, `tokens.js` `olive-900`, Swift `GlamorTokens.Color.olive900`) is removed with no alias; in this repo only `tone.olive.fill` read it. `#2E2413` stays the dark value of `warning.100`, so `tone.amber` keeps its colour in dark.
- **The shared-fill rule names every group.** docs/tones.md left out the bands: in light `band` and `sand` share `peach`'s fill and `band-strong` shares `copper`'s; in dark `band-strong` shares `cocoa`'s, with `band`. Olive and amber no longer share a fill in dark.
- **Tests.** `tests/marketing-tones.test.mjs` holds every pair of card tones at 8 apart (cocoa and olive had a floor of 2.5) and checks that the shared-fill rule in docs/tones.md names exactly the tones that share a fill, per theme. Both failed before the change. `npm run contrast` checks the same 570 pairs; every olive pair passes.
- **What a consumer does**: re-vendor to v0.15.0. A card drawn with `tone.olive` turns from dark brown to green olive, with a lighter olive disc behind its icon; a reference picture of such a card is taken again. Meridian: `node scripts/sync_tokens.mjs v0.15.0`, then `--check`; `--olive-900` leaves the CSS and `--olive-800` and `--olive-700` arrive, so search for `--olive-900` first and regenerate any list built from the custom properties. Glamor: set `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh` and run it; `olive900` leaves `GlamorTokens.Color`, `olive800` and `olive700` arrive, and the values of `toneOliveFill`, `toneOliveDisc` and `toneOliveOutline` change.

## v0.14.0 - 2026-12-19

Semver level: MINOR (additions only: no token is renamed, removed or changed in value, so no consumer draws anything differently until it reads one).

- **Card tones for marketing pages.** `tone.cocoa`, `tone.copper`, `tone.sand` and `tone.olive`, each with `fill`, `on-fill`, `muted`, `edge`, `disc`, `on-disc` and `outline` ([docs/tones.md](docs/tones.md)). The values are the same in light and dark, so a row of cards shows four colours in both themes; only the outline changes, where a card is close to the page, and with Increase contrast it is `border.control`, a 3:1 edge against the page. Text holds 4.5:1 and icons and control edges 3:1 on every tone, in all four modes.
- **The strong band.** `tone.band-strong` with `fill`, `on-fill`, `muted`, `edge`, `action` and `on-action`: a hero band that stays warm in light (copper) and in dark (cocoa), with the primary button that keeps its edge on it (ink in light, the copper accent in dark). `tone.band` keeps its value.
- **Two palette steps.** `cocoa.800` `#3A2418` and `olive.900` `#2E2413`, the two card grounds no step matched. Every other slot points at an existing step.
- **The library gate knows the new pairs.** `scripts/check-contrast.mjs` checks the tone and band pairs in all four modes (478 pairs became 570, with the outlines against the page in the two Increase contrast modes). `tests/marketing-tones.test.mjs` checks the slots, the contrast, the distance between the four fills in light and in dark, and that the band is warm in light. The size limits in `tests/budget.test.mjs` are raised for the new tokens (measured size plus 20%).
- **What a consumer does**: nothing until it reads one of the tokens. Re-vendor to v0.14.0 to read them: Meridian `node scripts/sync_tokens.mjs v0.14.0`, then `--check` (new custom properties only, no value changes); Glamor set `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh` and run it (`GlamorTokens.swift` gains the new colour constants, no existing one changes).

## v0.13.0 - 2026-12-08

Semver level: MINOR (additions only: no token is renamed, removed or changed in value, so no consumer draws anything differently until it reads one).

- **Category colours.** `category.1` to `category.9`, nine colours for telling kinds of thing apart, each with a dark value ([docs/categories.md](docs/categories.md)). They are numbered slots, never meanings. Each holds 3:1 as a glyph on its own 12% tile over every surface; every pair is told apart in normal vision and under protan, deutan and tritan simulation, and none sits near the accent or a status colour. Colour is never the only sign: a word or an icon sits beside it.
- **Terminal colours.** `terminal.bg`, `fg`, `dim`, `cursor`, `selection` and the sixteen ANSI colours, light and dark ([docs/terminal.md](docs/terminal.md)). Every one holds 4.5:1 on `terminal.bg`; the selection is the accent tint.
- **Two radii between the named ones.** `radius.sm-minus` 8 px and `radius.md-minus` 12 px, so a control and the card around it stay concentric across a 4 px inset.
- **The folded sidebar.** `sidebar.width-rail` 72 px, between `sidebar.width-icon` 48 px and `sidebar.width` 256 px.
- **The library gate knows the new pairs.** `scripts/check-contrast.mjs` checks the category glyphs, the terminal text and the cursor (332 pairs became 478). `tests/category-terminal.test.mjs` checks the minimum distance between every pair of categories and to the accent and the status colours, in four vision types, in both themes, and the order of the new radii and the rail width.
- **What a consumer does**: nothing until it reads one of the tokens. Re-vendor to v0.13.0 to read them: Meridian `node scripts/sync_tokens.mjs v0.13.0`, then `--check` (new custom properties only, no value changes); Glamor set `TOKENS_VERSION` and `TOKENS_COMMIT` in `scripts/vendor-tokens.sh` and run it (`GlamorTokens.swift` gains the new constants, no existing one changes).

## v0.12.0 - 2026-12-07

Semver level: MINOR (version 0.x: a removal from the Swift output is a minor step). Tokens are added and three are marked web only; on the web nothing is renamed or changed in value, so no web consumer draws anything differently until it reads a new token. In the Swift output two unused constants are removed.

- **Motion tokens for the web.** `dur.hover` (`--dur-hover`, an alias of `dur.fast`, 120 ms) for a hover fill or colour; `dur.indicator` (`--dur-indicator`, 300 ms, `dur.fast` under reduced motion) for a tab, segment or selection marker travelling between two places, the one move allowed longer than `dur.slow`; `dur.spin` (`--dur-spin`, 800 ms, with `linear`) for one turn of a loading spinner, which Meridian used to define itself. `dur.hover` and `dur.indicator` are web only: a native hover and a native tab switch are instant.
- **Web only, and out of the Swift output.** `motion.press` (0.98) and `motion.lift` (1.012) keep their values in the CSS and the JS and are marked `web-only`: native presses and lifts with a colour. `GlamorTokens.Number.motionPress` and `motionLift` are removed from `GlamorTokens.swift`; Glamor's sources do not read them. `GlamorTokens.Duration.durSpin` is added.
- **A web-only number stays a number.** A `web-only` token of a number kind came out of `tokens.js` as a string; it is a number now (a test pins it).
- **Descriptions say what is true.** `ease.standard` is for pulses and loops that run both ways, not for a state change. `dur.loop` and `dur.loop-slow`, `docs/motion.md` and `docs/status.md` say that a loop that signals loading keeps running under reduced motion and one that only decorates stops.
- **Menus and popovers fade in** (`docs/glass.md`). Sheets and drawers never animate opacity. Menus and popovers may: the fade is its own animation over `dur.fast` on `ease.enter`, so the panel is opaque after 120 ms while the move runs over `dur.base`. A longer fade, opacity on content that must stay readable and any entrance that ignores reduced motion stay forbidden.
- **What a consumer does**: re-vendor to v0.12.0. Meridian: `node scripts/sync_tokens.mjs v0.12.0`, then `--check`, and delete its own `--dur-spin` from `tokens/base.css`. Glamor: set `TOKENS_VERSION` and `TOKENS_COMMIT`, run `scripts/vendor-tokens.sh`; `motionPress` and `motionLift` leave the file (search `Sources/` and `Tests/` for them first: none read them at the time of writing) and `durSpin` appears. Products take the tokens through Meridian and change nothing.

## v0.11.0 - 2026-12-02

Semver level: MINOR. Tokens and one generated file are added; nothing is renamed, removed or changed in value, so no consumer draws anything differently.

- **Breakpoints** ([docs/breakpoints.md](docs/breakpoints.md)). The group `breakpoint` has four named widths: `xs` 480 px, `sm` 640 px, `md` 768 px, `lg` 1024 px. CSS cannot read a custom property in a media query, so the values stay literal widths in CSS; `tests/breakpoints.test.mjs` fails a CSS or mode-block width that is not `min-width: W` or `max-width: W-1` of a step. The generated files gain four additive lines each: `--breakpoint-xs` to `--breakpoint-lg` in `tokens/web/spacing.css` and `tokens/web/tokens.css`, the same keys in `tokens/web/tokens.js`, and the Swift `Length` constants `breakpointXs` to `breakpointLg` in `tokens/native/GlamorTokens.swift`.
- **Every role token has a description**. All 64 role colour tokens (surface, text, border, accent and status) carry a one-line `$description` that says when to use them; 34 were added in this cycle. `load()` in the build throws for a role colour token with no description or fewer than four words, and `tests/descriptions.test.mjs` pins it. No value changes.
- **Email tokens** ([docs/consumers.md](docs/consumers.md)). `tokens/email/email-tokens.json` is built from `tokens.json`: 25 roles (light and dark hex, with the token each comes from), 8 sizes and one font stack, for mail layouts that cannot read CSS variables. A consumer copies the file at the tag (it is listed in `exports` and `files`, and in the size budget); `tests/email.test.mjs` checks it is current, hex only, and that every text role reads 4.5:1 on its background in both themes.
- **Release tooling and checks** . `scripts/release.mjs` (the gate before a tag), `scripts/rc-check.mjs` (the release-candidate check against Meridian and Glamor), tests for the exports map, size limits, version and docs tables, CI that runs the release-candidate check on `v*-rc.*` tags, and the contact address `hi@efolusi.com`. Repository tooling; no token change.
- **What a consumer does**: re-vendor to v0.11.0. Meridian: `node scripts/sync_tokens.mjs v0.11.0`, then `--check` (four new custom properties; no CSS value changes; `tokens.json` gains the descriptions, so its pinned hash changes). Glamor: set `TOKENS_VERSION` and `TOKENS_COMMIT`, run `scripts/vendor-tokens.sh` (four new `Length` constants; the API file gains four lines). `@efolusi/email` (the shared email layout in sso-cloud): read colours, sizes and the font stack from `tokens/email/email-tokens.json` instead of copies, and delete the copies. Not in this release: `opacity.disabled` 0.5 and the dark `--surface-sunken`, which wait for a look decision.

## v0.10.0 - 2026-11-28

Semver level: MINOR. Two tokens are added; nothing is renamed or removed. Planned as v0.10.0, before Meridian 2.6.0.

- **Raised-surface depth for dark** ([docs/glass.md](docs/glass.md#raised-surfaces)). In dark the elevated card was a 1px ring in the border colour on `#26201B` over `#1C1814`, so it read flat (card 1.10:1, ring 1.40:1 against the page). Depth in dark comes from a lighter surface step and a visible edge, so two tokens are added:

  | Token | Light | Dark | Increase contrast, light / dark |
  |---|---|---|---|
  | `surface.elevated` (`--surface-elevated`, Swift `surfaceElevated`) | `#FFFFFF` (`{surface.card}`) | `#2E2721` | no own value |
  | `shadow.elevated` (`--shadow-elevated`, web only) | `0 1px 2px rgba(46,41,34,.04),0 2px 8px rgba(46,41,34,.05)` (the `shadow.sm` value) | `0 0 0 1px #453C31,inset 0 1px 0 rgba(255,244,230,.05),0 8px 24px rgba(0,0,0,.45)` | `0 0 0 1px #948A74,` + the light shadow / `0 0 0 1px #7C725E,` + the dark inset and shadow |

  Measured against the page (WCAG), dark: the card `#2E2721` 1.20:1 (was 1.10), the ring `#453C31` 1.63:1 (was 1.40); light: 1.03:1, which the soft shadow carries. The Increase contrast ring is `border.control`, the edge colour `border.default` already becomes in that mode: 3.30:1 in light and 3.72:1 in dark. The values were checked in a browser, light and dark side by side, before the commit (pictures kept with the internal notes).
- **`npm run contrast` checks them**. Primary, secondary, muted and link text, the focus ring and the form-control edge on `surface.elevated`, `accent.edge` on it in all four modes, the dark step (at least 1.15:1) and the ring against the page (at least 1.5:1 in dark, 3:1 with Increase contrast). New pairs: tests in `tests/elevated.test.mjs`.
- **What a consumer does**: re-vendor to v0.10.0, then use `var(--surface-elevated)` and `var(--shadow-elevated)` for a raised card, a tile, a notice and a sticker (Glamor: `surfaceElevated`, with its own ring and shadow built from the table). Cards in lists keep `surface.card`. A sunken well inside a raised card must not use `surface.sunken` (1.01:1 against `surface.elevated` in dark); use `surface.card` or a `border.default` edge.

## v0.9.0 - 2026-11-28

Semver level: MINOR. `dur.long` is removed, which is breaking for any consumer that used it; nothing in Meridian's components or Glamor reads it.

- **Breaking: `dur.long` (480 ms, web only) is replaced by `dur.modal`** ([docs/motion.md](docs/motion.md)). `dur.modal` is 400 ms, for a modal, a drawer or a panel, on web and native (Swift `durModal`, 0.4). No alias is kept. Like `dur.long`, it falls to the `dur.fast` fade under reduced motion. Replace every `--dur-long` use.
- **`ease.exit` is an ease-out**. It is now `cubic-bezier(.22,1,.36,1)`, the same curve as `ease.enter` (was `.5,0,.75,0`, an ease-in): the standard is ease-out for enters, exits and state changes. No component or product reads `--ease-exit` today, so nothing visible moves; Swift `Curve.easeExit` changes the same way.
- **Enter scales**. `motion.enter-scale.sm` 0.97 (tooltip, dropdown) and `motion.enter-scale.lg` 0.98 (modal, panel), CSS `--motion-enter-scale-sm` and `-lg`, Swift `motionEnterScaleSm` and `motionEnterScaleLg`. Both become 1 under reduced motion (no scale; the opacity cross-fade stays).
- **`shift.xl` is 32 px**, next to `shift.sm`, `md` and `lg`. It aliases `space.8` and is 0 under reduced motion. CSS `--shift-xl`, Swift `shiftXl`.
- **The exit pairing and the house values are written down** ([docs/motion.md](docs/motion.md)): an exit is one step shorter than its enter (fast 120 exits at 120, base 200 at 120, slow 250 at 200, modal 400 at 250); press 0.98 and fast 120 are the house values; ease-out everywhere except loops (`linear`); springs only for things with weight (native); movement, scale and blur only under `no-preference`, an opacity cross-fade under `reduce`.

## v0.8.0 - 2026-11-27

Semver level: MINOR (v0.8.0). Tokens are removed, which is breaking for any consumer that used them; while this repo is used only inside Efolusi, 0.6.0 and 0.7.0 shipped the same kind of change as a minor. The release also carries the font-size and control-height changes below.

- **Breaking: the accent is the owl's copper, the `ember` ramp is removed** ([docs/glass.md](docs/glass.md#the-accent)). Decided on 2026-11-27: one hue, `#CD8F69`, in both themes, so the interface fits the logo. A copper fill reads 2.12 to 2.72:1 as a shape on a light surface, so the shape or icon uses the new `accent.edge` (3:1, WCAG 1.4.11), and the accent as text is `text.link` (4.5:1). The `accent._` as text pair of the contrast tests is replaced by `accent.edge` at 3:1 on the page, card, sunken, track and border; `npm run contrast` checks those pairs in light, dark and both Increase contrast modes, and the new link, tint and focus pairs too (304 pairs, was 268).

  | Kind | Names |
  |---|---|
  | Removed, no alias (6) | `ember.50`, `ember.100`, `ember.150`, `ember.300`, `ember.600`, `ember.700` (CSS `--ember-50` and so on, `tokens.js` `ember-50`, Swift `GlamorTokens.Color.ember50`, DTCG `ember.50`: 24 export entries) |
  | New (5) | `copper.300` `#E7B496`, `copper.400` `#DBA582`, `copper.500` `#CD8F69`, `copper.600` `#BD805A`, `accent.edge` (`--accent-edge`, Swift `accentEdge`): light `#A0693C`, dark `#CD8F69`, increased `#443D32`, increased-dark `#EFCFAC` |

  | Token | Light, old → new | Dark, old → new |
  |---|---|---|
  | `accent` | `#B8491D` → `#CD8F69` | `#F2A36B` → `#CD8F69` |
  | `accent.hover` | `#A1401A` → `#DBA582` | `#F6BB8F` → `#DBA582` |
  | `accent.active` | `#8A3615` → `#BD805A` | `#E8935A` → `#BD805A` |
  | `accent.subtle` | `#FCEEE4` → `#F4E9D2` | `#3A2418` (same) |
  | `accent.subtle-border` | `#F7D9C2` → `#EFCFAC` | `#5A3622` (same) |
  | `accent.contrast` | `#FFFFFF` → `#1E1A14` | `#1E1A14` (same) |
  | `accent.subtle-fg` | `#A1401A` → `#5C3A1F` | `#F2A36B` → `#EFCFAC` |
  | `text.link` | `#A1401A` → `#7A4E2B` | `#F2A36B` → `#DBA582` |
  | `text.link-hover` | `#7E3214` → `#5C3A1F` | `#F6BB8F` → `#E7B496` |
  | `focus.ring-color` | `#A1401A` → `#7A4E2B` | `#F2A36B` → `#DBA582` |
  | `surface.brand` | `#F7E6D6` → `#F4E9D2` | `#3A2418` (same) |
  | `surface.brand-hover` | `#F2DCC4` → `#EFCFAC` | `#44291B` (same) |
  | `field.1` | `#F7E6D6` → `#F4E9D2` | `#3A2418` (same) |
  | `field.2` | `#F2DCC4` → `#EFCFAC` | `#44291B` (same) |
  | `text.on-brand` | `#1E1A14` (same) | `#F7E6D6` → `#F4E9D2` |

  15 tokens, 22 changed values. `tone.band.fill` (light) and `tone.band.on-fill` (dark) follow their aliases, `focus.ring` and the dark `::selection` follow their colours: Swift shows 17 changed constants. The label on the accent is ink in both themes (6.37:1 on copper; white was 5.24:1 on ember).

  What a consumer does: re-vendor to v0.8.0 (Meridian `sync_tokens`, Glamor `scripts/vendor-tokens.sh`), then remove every `--ember-*` and `Color.ember*` use (a `var()` that points at a missing property is silently invalid); read `accent.edge` for a copper icon, line, thin fill or 1px edge on a light surface (`--accent-edge`, Swift `accentEdge`); use `text.link` for the accent as text; look at primary buttons, checked states, tabs and charts in light. Meridian and Glamor release the same day on the same tag.

- **`accent.edge` has Increase contrast values**. With `prefers-contrast: more` the border ground becomes the control edge (`#948A74`, `#7C725E`) and the copper edge read 1.34 and 1.75 there, so `accent.edge` is `sand.800` `#443D32` in light and `brand.200` `#EFCFAC` in dark: 3.14 and 3.21 on the control edge, 8.36 to 11.92 on the other grounds. Swift `accentEdge` carries `increasedLight` and `increasedDark`. No cocoa.

- **Font sizes below 11px** ([docs/sizes.md](docs/sizes.md)). `text.3xs` is 10px and `text.4xs` is 9px, so Meridian's sub-11px literals can use tokens. Swift `text3xs` and `text4xs`.
- **Control heights 32px and 40px**. `control.h-sm-plus` is 32px (compact 28px) and `control.h-md-plus` is 40px (compact 34px), both `tap.min` on a coarse pointer, like the other heights. Swift `controlHSmPlus`, `controlHMdPlus`.

## v0.7.0 - 2026-11-22

- **Breaking: `material.glow` is removed**. The coloured glow read as too large; the rule now is contact shadows only, no coloured glow, and none in dark ([docs/glass.md](docs/glass.md)). Remove every `--material-glow` and `materialGlow` use.

## v0.6.1 - 2026-11-22

- **Fix: form-control edges keep 3:1 on the lifted dark surfaces**. `border.control` dark is `#7C725E` (was `{sand.600}`, 2.88:1 on `surface.sunken`; now 3.06, 3.39 on the card, 3.72 on the page). The contrast gate checks form-control edges on every surface, so a consumer pair like this fails here first.

## v0.6.0 - 2026-11-22

- **Warm glass palette** ([docs/glass.md](docs/glass.md)). The direction chosen on 2026-11-22: an `ember` ramp for the accent, links and focus; `sand.75` and `sand.150`; lighter paper and lifted dark surfaces; `surface.brand` becomes the warm band (`ember.100`, dark `#3A2418`) and `text.on-brand` dark ink on it. Cocoa stays only in the product marks and the wordmark. Radius 10, 16, 22, 28 px; `weight.display` 560, `tracking.display` -0.025em, `leading.tight` 1.1; softer shadows, and a ring plus shadow in dark. `field.0` to `field.3`: the quiet field behind the page.
- **Breaking: `tone.cocoa` is renamed `tone.band`.** Its fill is the warm band now, its text `text.on-brand`. Rename every `tone-cocoa` use.
- **Contrast kept on the lifted dark surfaces:** `text.muted` dark `#A89E8D`, `danger.600` dark `#EB6E5C` and increased-dark `#EC7C6D`, `warning.600` increased-dark `#DC8B3A`, `state.hover-on-tab` dark `#2C2520` and increased-dark `#3A322A`.
- **Glass material from one number**. `glass.strength` (0.33) and `material.*` derived from it: `clear`, `regular`, `chrome`, `thick` (with a floor so text behind a sheet never reads through), `blur`, `blur-thick`, `saturate`, `edge`, `spec`, `spec-low`, `sheen`, `glow`, `tint`; `field.strength`; `motion.lift` and `motion.press`. CSS keeps the formulas live; `tokens.js` and Swift get the numbers (`materialThickDark` for the dark floor). Every material turns solid under `prefers-reduced-transparency`, `prefers-contrast: more` and without `backdrop-filter` (new modes `reduced-transparency` and `no-backdrop`; mode blocks can now carry a `supports` condition).
- **Contrast gate for glass**. `npm run contrast` and a CI job check every pair on glass against the worst backdrop, and the sheet ghost-text limit.
- **A nested light subtree inside a dark page gets the light values back:** the base block and the `increased`, `reduced-transparency` and `no-backdrop` blocks also select `[data-theme="light"]`.
- **Fix: a nested dark subtree resolves aliases in dark**. An alias whose target changes in a mode (`status.success.bg`, `surface.panel`) is declared again in that mode's block.

- **The Design Tokens logo is the logo-system file.** `assets/design-tokens.svg` is replaced byte for byte by the approved file (sha256 starts 4877ab6e1951): the same four cells, now on the 64 artboard in the square box, one path. The README names `efolusi/efolusi` as the source of the marks.
- **New: the Design Tokens logo, `assets/design-tokens.svg`.** A circle, a square, a pill and a leaning bar in one grid, one colour, tight viewBox (ratio 1). It is the mark `efolusi.com` shows for Design Tokens.

## v0.5.0 - 2026-11-22

- **A semantic status layer** ([docs/status.md](docs/status.md)). `--status-<s>-bg`, `-border`, `-text`, `-solid` and `-on-solid` for `success`, `warning`, `danger` and `info` (Swift `statusDangerBg` and so on), remapped in dark and both Increase contrast modes. Tests hold 4.5:1 for `text` on `bg`, the card and the page, and for `on-solid` on `solid`, and 3:1 for `solid` on the card, in every mode.
- **Status border is decorative.** A component that shows status by its outline alone uses `status-<s>-solid` for the outline. `docs/status.md` also maps `brand-600` (Toast info icon) to `status.info.text` and `success-500` (Avatar badge) to `status.success.solid`.
- **An `info` ramp** (`info.100`, `.300`, `.600`, `.on-dark`, `.contrast`), the fourth status. Components read `status.info.*`.
- **Six semantic tokens for raw ramp uses** in Meridian's components: `border.hover`, `surface.track`, `surface.brand-hover`, `text.disabled`, `accent.warm`, `accent.soft`. The docs map every other raw `brand`, `sand`, `cream`, `peach`, `caramel` and `cocoa` stop to a token that already existed.
- **Loop durations.** `dur.loop` 1400 ms and `dur.loop-slow` 1600 ms, in CSS, JS and Swift, with no reduced-motion value: a loop stops, it is not shortened.
- **Notice rule 3 allows a `role="log"` stack.** The polite live region can be `role="status"`, or one `role="log"` stack with `aria-live="polite"` and no role on each notice, so nothing is announced twice (Meridian's Toast does this). A doc check states both.
- Additions only, so a MINOR release (0.5.0). Meridian re-vendors, then Glamor.

## v0.4.0 - 2026-11-21

- **A shared motion scale** ([docs/motion.md](docs/motion.md)). Durations `dur.fast` 120 ms, `dur.base` 200 ms, `dur.slow` 250 ms, `dur.progress` 250 ms (use with `linear`) and `dur.long` 480 ms (web marketing only, not in Swift); four curves, `ease.standard`, `ease.enter`, `ease.exit` and `ease.emphasised`, each with four numbers so SwiftUI's `timingCurve` runs the same curve; distance steps `shift.sm`, `shift.md` and `shift.lg` (4, 8, 16, aliases of `space.1`, `space.2` and `space.4`); holds `hold.spinner-delay` 300 ms, `hold.spinner-min` 500 ms, `hold.confirm` 1500 ms, `hold.notice` 8000 ms and `guard.click` 300 ms. The numbers are Glamor's, so web and native share one set.
- **Reduced motion is in the tokens.** `effects.css` swaps them inside `@media (prefers-reduced-motion:reduce)`: `dur.base`, `dur.slow` and `dur.long` fall to the `dur.fast` fade, `dur.progress` is an instant jump, and `shift.*` is 0. `tokens.js` gets the same values as `modes["reduced-motion"]`. Swift carries no reduced values; Glamor applies the rule with `reduceMotion`.
- **Reduced motion does not bounce.** `ease.emphasised` becomes `ease.standard` in the reduced-motion block (CSS and `modes["reduced-motion"]` in `tokens.js`); `ease.standard`, `ease.enter` and `ease.exit` never overshoot and stay. Glamor's `reduceMotion` applies the same swap ([docs/motion.md](docs/motion.md)).
- **Notice rules are part of the contract** ([docs/motion.md](docs/motion.md#notices)): a notice with an action, an error, or anything the user must act on never dismisses itself; one that does pauses while hovered or focused and while the window is not visible, has a visible dismiss control, and is announced through a polite live region (`role="status"`). This is WCAG 2.2.1 for `hold.notice`.
- **Breaking: four tokens renamed, no alias.** Replace each name where you use it.

  | Before | After |
  |---|---|
  | `--dur-med` (`dur.med`, Swift `durMed`) | `--dur-base` (`dur.base`, `durBase`) |
  | `--ease-out` (`ease.out`, `easeOut`) | `--ease-enter` (`ease.enter`, `easeEnter`) |
  | `--ease-in-out` (`ease.in-out`, `easeInOut`) | `--ease-standard` (`ease.standard`, `easeStandard`) |
  | `--ease-spring` (`ease.spring`, `easeSpring`) | `--ease-emphasised` (`ease.emphasised`, `easeEmphasised`) |

- **Three values changed, names kept:** `dur.fast` 100 → 120 ms, `dur.base` (was `dur.med`) 160 → 200 ms, `dur.slow` 240 → 250 ms.
- **A token can be web-only.** `"web-only": true` in a token's extension keeps it in the CSS and the JS and out of Swift; `dur.long` is the first.
- **The motion tokens sit in `effects.css`** with the shadows and z-index. `shift.*` aliases `--space-*`, so load `spacing.css` with it.
- Meridian and Glamor re-vendor to 0.4.0 before either releases. Meridian's callers of the renamed tokens, and Glamor's re-vendor, are separate changes.
