# Warm glass

The palette, the glass material and the rules that go with them. This direction was chosen on 2026-11-22: a warm paper page and a touch of glass. The accent was ember until 2026-11-27 and is now the owl's copper (see "The accent" below). Cocoa (`brand.950`) stays only in the product marks and the wordmark; no interface token points at it.

## Palette

| Token | Light | Dark | Use |
|---|---|---|---|
| `copper.300` to `copper.600` | `#E7B496`, `#DBA582`, `#CD8F69`, `#BD805A` | ramp, same in both | The accent ramp: the owl's copper at 500 |
| `sand.75`, `sand.150` | `#F6F4EF`, `#EDE6DA` | ramp | New paper stops |
| `surface.page` | `{sand.25}` | `#1C1814` | The page |
| `surface.card` | `#FFFFFF` | `#26201B` | Cards |
| `surface.elevated` | `{surface.card}` | `#2E2721` | A raised card, tile, notice or sticker; pair with `shadow.elevated` |
| `surface.brand` | `{brand.100}` | `#3A2418` | The warm band (was a cocoa slab); text on it is `text.on-brand` |
| `accent` | `{copper.500}` | `{copper.500}` | Primary actions: the fill, one hue in both themes |
| `accent.edge` | the accent at lightness 0.57 (`#A0693C` with the copper) | `{accent._}` | The 1px edge of the accent fill and the colour of a copper icon, line or thin fill on a light surface; Increase contrast: the accent at lightness 0.36 light, 0.885 dark |
| `text.link`, `focus.ring-color` | `{brand.700}` | `{copper.400}` | Links and focus |
| `field.0` to `field.3` | paper and three warm glows | dark paper and three warm glows | The field behind the page that glass blurs |

## The accent

Copper is lighter than the ember it replaced, so the accent works as a fill and a label, not as a line or as text:

| Role | Token | Light | Dark | Needs |
|---|---|---|---|---|
| The fill (button, checked box, switch on) | `accent` | `#CD8F69` | `#CD8F69` | none alone; the label on it is `accent.contrast` (ink `#1E1A14`, 6.37:1) |
| The shape or icon on a surface (the 1px edge of the fill, a check mark, a tab underline, a progress fill, a chart line) | `accent.edge` | `#A0693C` | `#CD8F69` | 3:1 on the page, card, sunken, track and border (WCAG 1.4.11): 3.58 to 4.58 in light, 4.63 to 6.49 in dark |
| A link or inline action | `text.link` | `#7A4E2B` | `#DBA582` | 4.5:1 |
| An accent-coloured word that is not a link (a highlighted word in a heading or a sentence) | `accent.text` | `#925934` | `#E7A780` | 4.5:1 on the page, card, panel, sunken and subtle grounds: 5.16 or more in light, 7.07 or more in dark. The accent's hue and chroma at lightness 0.52 (light) and 0.78 (dark), so a site that sets `--accent` keeps 4.5:1 |

`accent` as a shape reads 2.12 to 2.72:1 on a light surface, so a component never draws a copper shape without `accent.edge`. In dark the edge is the fill, so it is invisible and moves no layout. Hover and pressed are the accent one lightness step up and down (`#DBA582` and `#BD805A` with the copper) in both themes; see [the accent family](consumers.md#the-accent-family). Cocoa stays out: `text.link-hover` uses `brand.800` and `accent.subtle-fg` lands on its value with the copper, no token uses `brand.900` or `brand.950`.

`accent.warm` and `accent.soft` are under 3:1 on a light surface too. They are decoration only, never a control's only edge:

| Token | On the page | On a card | On sunken | Used by a token | Used in Meridian | Used in Glamor |
|---|---|---|---|---|---|---|
| `accent.warm` | 2.89 | 2.99 | 2.72 | none | no component; the Tailwind preset passes the name on | no view |
| `accent.soft` | 1.83 | 1.89 | 1.72 | none | no component; the Tailwind preset passes the name on | no view |

Read on the main branch of both on 2026-12-31. Three checks keep it so: `tests/accent-copper.test.mjs` here (no token points at either), `tests/accent-edge-shapes.test.mjs` in Meridian (no fill, border, stroke or text outside a gradient) and `scripts/check-colors.sh` in Glamor (no view names them). A shape takes `accent.edge`.

With Increase contrast (`prefers-contrast: more`) the border ground becomes the control edge (`#948A74` light, `#7C725E` dark), where the copper edge reads only 1.34 and 1.75. So `accent.edge` has its own values in that mode: the accent at lightness 0.36 in light (`#443B32` with the copper) and 0.885 in dark (`#EED4B9`). They follow `--accent`, so the edge keeps the hue of the product's accent, faintly in light. The edge turns neutral brown or tan there with the copper, and in dark it is visible against the copper fill, which is the point of the mode. Measured, 3:1 needed:

| Ground | Light | Dark | Light, increased | Dark, increased |
|---|---|---|---|---|
| page | 4.43 | 6.49 | 10.59 | 12.40 |
| card | 4.58 | 5.92 | 10.95 | 11.31 |
| sunken | 4.17 | 5.34 | 9.96 | 10.19 |
| track | 3.58 | 4.63 | 8.55 | 8.84 |
| border | 3.79 | 4.63 | 3.21 | 3.33 |

`brand.800` (2.96 on the light control edge) and `copper.300` (2.57 on the dark one) were tried and fall short; `brand.900` and `brand.950` are cocoa and stay out.


Shape: `radius.sm` to `xl` are 10, 16, 22 and 28 px. `weight.display` is 560, `tracking.display` -0.025em, `leading.tight` 1.1. Elevation is `shadow.sm`, `md`, `lg`: soft warm shadows in light, a 1 px `#3A322A` ring plus a black shadow in dark. A raised card, tile or notice uses `surface.elevated` and `shadow.elevated` instead (see "Raised surfaces").

## Raised surfaces

In dark a black shadow cannot show on a near-black page, so `shadow.sm` there is only a 1px ring in `border.default`: the card (`#26201B`) is 1.10:1 against the page (`#1C1814`) and the ring 1.40:1, and a raised card reads flat. Depth in dark comes from a lighter surface step and a visible edge. Light carries depth with a soft shadow (card 1.03:1 against the page), so light needs no new colour.

| Token | Light | Dark | Increase contrast (light, dark) |
|---|---|---|---|
| `surface.elevated` | `#FFFFFF` (the card) | `#2E2721`, 1.20:1 against the page | same as the normal values |
| `shadow.elevated` | `0 1px 2px rgba(46,41,34,.04),0 2px 8px rgba(46,41,34,.05)` (`shadow.sm`) | `0 0 0 1px #453C31,inset 0 1px 0 rgba(255,244,230,.05),0 8px 24px rgba(0,0,0,.45)` | the ring becomes `border.control`: `#948A74` (3.30:1 against the page) and `#7C725E` (3.72:1) |

In dark the ring is `border.strong`, 1.63:1 against the page, 1.36:1 against the card itself. The inset 1px line is a faint top highlight (alpha .05, 1.15:1 against the card body): it lifts the top edge and is not a border. The 8px/24px black shadow darkens the page under the card. Text on `surface.elevated` passes the same pairs as on `surface.card` (primary 12.82:1, secondary 8.69, muted 5.56, link 6.80 in dark), and `npm run contrast` checks them and the ring.

When to use it:

- Use `surface.elevated` with `shadow.elevated` for a raised card, a tile, a notice and a sticker: something that sits on the page and should lift off it.
- Cards in lists keep `surface.card` with their normal edge: a list of raised cards would flatten the page again.
- A sunken well inside a raised card must not use `surface.sunken`: in dark it is `#2F2822`, 1.01:1 against `#2E2721`, and disappears. Use `surface.card` (`#26201B`, 1.09:1 against it, reads as an inset) or a `border.default` edge.
- A box-shadow is web-only: Glamor reads `surface.elevated` and builds the ring and shadow itself, from the table above.

## One number: `glass.strength`

`glass.strength` is 0.33. Every material value is derived from it, so changing the strength is one edit:

| Token | Formula | At 0.33 (light / dark) | Use |
|---|---|---|---|
| `material.clear` | 1 − s × 0.58 | 0.8086 | Controls on a panel: theme switch, segmented control, search field |
| `material.regular` | 1 − s × 0.54 | 0.8218 | Cards and panels on the static field, no backdrop blur |
| `material.chrome` | 1 − s × 0.18 | 0.9406 | Bars that content scrolls under. As thick as a sheet at 0.33: muted and status text sit on bars too, over any content |
| `material.thick` | max(0.92, 1 − s × 0.18) / max(0.94, 1 − s × 0.16) | 0.9406 / 0.9472 | Sheets and popovers |
| `material.blur` | 12px + 16px × s | 17.28px | Backdrop blur of bars |
| `material.blur-thick` | fixed | 28px | Backdrop blur of sheets and popovers |
| `material.saturate` | 1 + 0.8 × s | 1.264 | Backdrop saturation |
| `material.edge`, `spec` | 0.75 or 0.95 × min(1, 1.6 s); dark 0.14 or 0.22 × … | 0.396, 0.5016 / 0.0739, 0.1162 | White rim and inner top highlight |
| `material.spec-low`, `sheen` | 0.35 or 0.55 × s; dark 0.05 or 0.1 × s | 0.1155, 0.1815 / 0.0165, 0.033 | Inner bottom highlight, diagonal sheen |
| `material.tint` | colour | `#FFFDF9` / `#26201B` | The glass colour; the opacities above apply to it |
| `field.strength` | s | 0.33 | Opacity of the field glows |

In CSS the formulas stay live (`calc(1 - var(--glass-strength) * 0.58)`). In `tokens.js` and Swift they are evaluated to numbers; a number that differs in dark gets its own Swift constant (`GlamorTokens.Number.materialThickDark`).

## Fallbacks

Every material becomes solid (opacity 1, blur 0, saturate 1, sheen 0) in three cases, emitted as mode blocks after the dark blocks so they win. The blocks select `:root`, `[data-theme="light"]` and `[data-theme="dark"]`, so a nested theme subtree turns solid too; the base block also selects `[data-theme="light"]`, so a light subtree inside a dark page gets the light values back:

| Mode | Web |
|---|---|
| `reduced-transparency` | `@media (prefers-reduced-transparency: reduce)` |
| `increased` | `@media (prefers-contrast: more)` |
| `no-backdrop` | `@supports not (backdrop-filter: blur(1px))` |

Forced colours are the component's job (Meridian): system colours, no blur, and a visible style for every selected or checked state.

## Rules for components

- Blur only what content scrolls under: bars, toolbars, the tab bar, sheets, popovers. Cards and panels use `material.regular` without a backdrop blur.
- At most four blurred surfaces on screen. Never nest a blurred surface in another: the outer one becomes the backdrop root and the inner one blurs nothing.
- Sheets and drawers never animate their opacity. An opacity entrance shows the text behind them for the length of the animation. Enter by transform only. Menus and popovers are the exception: they fade in as they move, and the fade is bounded. Its own animation runs over `dur.fast` on `ease.enter`, so the panel is opaque after 120 ms while the move runs over `dur.base`. A fade longer than `dur.fast`, an opacity change on content that must stay readable (the text inside the panel, a sheet, a drawer) and any entrance that ignores reduced motion stay forbidden. Under reduced motion they cross-fade over `dur.fast`.
- On chrome glass (a bar) sit `text.primary`, `text.muted` and the status text (`status.<s>.text`); `text.secondary` sits on regular and thick glass, and on clear glass inside a bar (a search placeholder). These are the pairs the gate below proves.
- No coloured glow (decision of 2026-11-22: the shadow under the orange buttons looked too big). A filled button (accent, brand band, danger) has a contact shadow only: at most 3px offset and 8px blur, its coloured part at most 0.16 alpha; hover adds at most 2px of blur; in dark no coloured shadow at all. Glass bars and sheets use the neutral shadow scale.
- Decorative text added in CSS gets empty alt text (`content: "On" / ""`).

## Contrast gate

`npm run contrast` (`scripts/check-contrast.mjs`, a CI job) checks every text and icon pair against the worst backdrop that can sit behind it: each field stop at its strength, the accent, the code block, a card and the band, under chrome, clear and thick glass, in light and dark. Text needs 4.5:1, focus rings and the accent as a shape (`accent.edge` on the page, card, sunken, track and border, in light, dark and both Increase contrast modes) 3:1. Backdrops include pure black and pure white, for content that is not a token (photos, video, a product's own art), and the bar is checked for primary, muted and status text. Disabled text is exempt: WCAG 1.4.3 does not apply to inactive controls. A raised card is checked too: text, focus ring, form-control edge and `accent.edge` on `surface.elevated`, the dark step (1.15:1 or more) and the ring against the page (1.5:1 or more in dark, 3:1 with Increase contrast). It also checks the sheet rule: text behind a sheet shows at most 1.25:1 before the blur. It fails the build on any miss. The solid pairs (text on every surface, status colours, both Increase contrast modes) stay in `tests/contrast.test.mjs`, which `npm test` runs.
