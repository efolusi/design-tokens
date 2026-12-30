# Card tones and the bands

Colours for the cards and the bands of a product's marketing page. They sit beside the three older feature-card tones (`tone.peach`, `tone.band`, `tone.amber`), which keep their names and values; [the older tones](#the-older-tones) gives them.

## Card tones

Four tones: `cocoa`, `copper`, `sand` and `olive`. A page gives one card one tone, and a row of cards shows several. Each tone has the same seven slots. CSS names are `--tone-<tone>-<slot>`; Swift names are `GlamorTokens.Color.tone<Tone><Slot>` (`toneCocoaOnFill`).

| Slot | Use |
|---|---|
| `fill` | The ground of the card |
| `on-fill` | Titles and body text on the card |
| `muted` | Supporting text: a caption, a meta line |
| `edge` | A control edge, an icon or a thin line on the card |
| `disc` | The round ground of an icon on the card, a tone of the fill |
| `on-disc` | The icon inside the disc |
| `outline` | The card's own 1px outline against the page |

| Tone | `fill` | `on-fill` | `muted` | `edge` | `disc` | `on-disc` | `outline` light | `outline` dark |
|---|---|---|---|---|---|---|---|---|
| `cocoa` | `cocoa.800` `#3A2418` | `brand.100` | `sand.300` | `copper.400` | `brand.800` | `copper.300` | the fill | `sand.700` |
| `copper` | `copper.300` `#E7B496` | `sand.950` | `sand.800` | `sand.800` | `copper.500` | `sand.950` | the fill | the fill |
| `sand` | `brand.100` `#F4E9D2` | `sand.950` | `sand.800` | `brand.700` | `sand.300` | `brand.700` | `sand.200` | the fill |
| `olive` | `olive.800` `#3C4110` | `brand.100` | `sand.300` | `copper.400` | `olive.700` | `copper.300` | the fill | `sand.700` |

## The strong band

`tone.band-strong` is the band behind a marketing hero or a paid-plan panel. It stays warm in both themes. `tone.band` (and `surface.brand`, which it points at) is pale sand in light, so it does not carry a hero.

| Slot | Light | Dark | Use |
|---|---|---|---|
| `fill` | `copper.300` | `cocoa.800` | The band |
| `on-fill` | `sand.950` | `brand.100` | Titles and body text |
| `muted` | `sand.800` | `sand.300` | Supporting text |
| `edge` | `sand.800` | `sand.500` | The outline of a secondary button or a field on the band |
| `action` | `sand.950` | `accent._` | The fill of the primary button |
| `on-action` | `brand.100` | `accent.contrast` | The label and icon of the primary button |

The accent fill (`accent._`, copper) is 1.47:1 against the light band, so a copper button has no edge there. On the band the primary button takes `action` instead: ink in light, the copper accent in dark.

## The dark band

`tone.band-dark` is a band that is dark in both themes: the panel of apps or plans further down a marketing page, below the hero. Its slots are those of the strong band.

| Slot | Light | Dark | Use |
|---|---|---|---|
| `fill` | `cocoa.800` | `cocoa.925` | The band |
| `on-fill` | `brand.100` | `brand.100` | Titles and body text |
| `muted` | `copper.400` | `copper.400` | Supporting text |
| `edge` | `copper.400` | `copper.400` | The outline of a secondary button, a field or a small label on the band |
| `action` | `brand.100` | `brand.100` | The fill of the primary button |
| `on-action` | `cocoa.800` | `cocoa.800` | The label and icon of the primary button |

The focus ring keeps its tokens on the band. In light `focus.ring-color` is close to the band (2.04:1), and the white `focus.ring-offset` inside it carries the edge (14.53:1); in dark the ring itself does (7.74:1).

On the dark page the band is 1.05:1 off the page. It takes `shadow.lg`, whose 1px ring draws its edge in dark, as a raised card's does.

## The older tones

`tone.peach`, `tone.band` and `tone.amber` are the ground and the text of a feature card. They carry only `fill` and `on-fill`: a card that needs a muted line, an edge or an icon disc takes one of the card tones above. CSS names are `--tone-<tone>-fill` and `--tone-<tone>-on-fill`; Swift names are `GlamorTokens.Color.tone<Tone>Fill` and `tone<Tone>OnFill`.

| Token | Points at | Light | Dark |
|---|---|---|---|
| `tone.peach.fill` | `brand.100` | `#F4E9D2` | `#F4E9D2` |
| `tone.peach.on-fill` | `sand.950` | `#1E1A14` | `#1E1A14` |
| `tone.band.fill` | `surface.brand` | `#F4E9D2` | `#3A2418` |
| `tone.band.on-fill` | `text.on-brand` | `#1E1A14` | `#F4E9D2` |
| `tone.amber.fill` | `warning.100` | `#FDF3E0` | `#2E2413` |
| `tone.amber.on-fill` | `text.primary` | `#1E1A14` | `#F3EFE7` |

`tone.peach` stays light in dark. `tone.band` follows `surface.brand`, so it is pale sand in light and cocoa in dark.

## Rules

- A card tone has the same values in light and in dark, except the outline. A row of tone cards then shows as many colours in light as in dark.
- The outline matters where a card is close to the page: `sand` on the light page (1.16:1) and the two dark grounds on the dark page (`cocoa` 1.21:1, `olive` 1.64:1). Elsewhere it equals the fill and draws nothing. With Increase contrast every outline is `border.control`, a 3:1 edge against the page (3.30:1 light, 3.72:1 dark), as `border.default` becomes for every other card.
- Some tones share a fill. In light: `peach`, `band` and `sand`; `copper` and `band-strong`; `cocoa` and `band-dark`. In dark: `peach` and `sand`; `cocoa`, `band` and `band-strong`. Do not put two of one group side by side. The older tones (`peach`, `band`, `amber`) carry only `fill` and `on-fill`; the card tones carry all seven slots.
- The dark band (`band-dark`) is the fill of `cocoa` in light and 5.0 from it in dark, closer than 8 (OKLab times 100). A cocoa card never sits on the dark band or beside it.
- An icon disc takes the `disc` and `on-disc` of its own card, never a colour from another tone.
- A tone is not a status and not a category. Colour is never the only sign: a card has a title.
- `cocoa` and `olive` are the two dark grounds: a red brown and a green olive, 9.9 apart in OKLab (times 100). Every pair of card tones is 8 or more apart in light and in dark. Cocoa and olive stay 8 or more apart with simulated protan, deutan and tritan vision too (10.0, 8.0 and 8.7), because olive is also the lighter of the two.

## Contrast

Measured with the WCAG 2 formula by `scripts/check-contrast.mjs`, which fails the build below the limit. `tests/marketing-tones.test.mjs` and, for the dark band, `tests/page-surfaces.test.mjs` check the same pairs, the distances between the four fills (8 or more for every pair), the warmth of the band in light and that the shared-fill rule above names exactly the tones that share a fill.

| Pair | Limit | Light | Dark | Light, increased | Dark, increased |
|---|---|---|---|---|---|
| `tone.cocoa.on-fill` on `tone.cocoa.fill` | 4.5:1 | 12.06 | 12.06 | 12.06 | 12.06 |
| `tone.cocoa.muted` on `tone.cocoa.fill` | 4.5:1 | 9.35 | 9.35 | 9.35 | 9.35 |
| `tone.cocoa.edge` on `tone.cocoa.fill` | 3:1 | 6.72 | 6.72 | 6.72 | 6.72 |
| `tone.cocoa.on-disc` on `tone.cocoa.disc` | 3:1 | 5.46 | 5.46 | 5.46 | 5.46 |
| `tone.copper.on-fill` on `tone.copper.fill` | 4.5:1 | 9.37 | 9.37 | 9.37 | 9.37 |
| `tone.copper.muted` on `tone.copper.fill` | 4.5:1 | 5.80 | 5.80 | 5.80 | 5.80 |
| `tone.copper.edge` on `tone.copper.fill` | 3:1 | 5.80 | 5.80 | 5.80 | 5.80 |
| `tone.copper.on-disc` on `tone.copper.disc` | 3:1 | 6.37 | 6.37 | 6.37 | 6.37 |
| `tone.sand.on-fill` on `tone.sand.fill` | 4.5:1 | 14.37 | 14.37 | 14.37 | 14.37 |
| `tone.sand.muted` on `tone.sand.fill` | 4.5:1 | 8.90 | 8.90 | 8.90 | 8.90 |
| `tone.sand.edge` on `tone.sand.fill` | 3:1 | 5.91 | 5.91 | 5.91 | 5.91 |
| `tone.sand.on-disc` on `tone.sand.disc` | 3:1 | 4.58 | 4.58 | 4.58 | 4.58 |
| `tone.olive.on-fill` on `tone.olive.fill` | 4.5:1 | 8.91 | 8.91 | 8.91 | 8.91 |
| `tone.olive.muted` on `tone.olive.fill` | 4.5:1 | 6.91 | 6.91 | 6.91 | 6.91 |
| `tone.olive.edge` on `tone.olive.fill` | 3:1 | 4.97 | 4.97 | 4.97 | 4.97 |
| `tone.olive.on-disc` on `tone.olive.disc` | 3:1 | 3.96 | 3.96 | 3.96 | 3.96 |
| `tone.band-strong.on-fill` on `tone.band-strong.fill` | 4.5:1 | 9.37 | 12.06 | 9.37 | 12.06 |
| `tone.band-strong.muted` on `tone.band-strong.fill` | 4.5:1 | 5.80 | 9.35 | 5.80 | 9.35 |
| `tone.band-strong.action` on `tone.band-strong.fill` | 3:1 | 9.37 | 5.35 | 9.37 | 5.35 |
| `tone.band-strong.on-action` on `tone.band-strong.action` | 4.5:1 | 14.37 | 6.37 | 14.37 | 6.37 |
| `tone.band-strong.edge` on `tone.band-strong.fill` | 3:1 | 5.80 | 4.25 | 5.80 | 4.25 |
| `tone.band-dark.on-fill` on `tone.band-dark.fill` | 4.5:1 | 12.06 | 13.89 | 12.06 | 13.89 |
| `tone.band-dark.muted` on `tone.band-dark.fill` | 4.5:1 | 6.72 | 7.74 | 6.72 | 7.74 |
| `tone.band-dark.action` on `tone.band-dark.fill` | 3:1 | 12.06 | 13.89 | 12.06 | 13.89 |
| `tone.band-dark.on-action` on `tone.band-dark.action` | 4.5:1 | 12.06 | 12.06 | 12.06 | 12.06 |
| `tone.band-dark.edge` on `tone.band-dark.fill` | 3:1 | 6.72 | 7.74 | 6.72 | 7.74 |
| the focus ring on `tone.band-dark.fill` (offset or ring, whichever stands off) | 3:1 | 14.53 | 7.74 | 14.53 | 7.74 |
| `focus.ring-color` on `focus.ring-offset` | 3:1 | 7.11 | 7.45 | 7.11 | 7.45 |
| each `tone.<tone>.outline` on `surface.page`, Increase contrast | 3:1 | | | 3.30 | 3.72 |

## Palette steps

Three card colours are palette steps of their own: `cocoa.800` `#3A2418`, and the `olive` group, `olive.800` `#3C4110` (the fill) and `olive.700` `#545A2A` (the disc). `#3A2418` was already a colour of the system written as a literal, in the dark values of `surface.brand`, `field.1` and `accent.subtle` (which `terminal.selection` points at); the step gives the tone a name to point at instead of another copy, and pointing the older literals at it is a separate change. The nearest older steps to `cocoa.800` are close but other colours: `cocoa.900` `#3A2012` is redder. The olive steps are numbered by lightness like the `sand` and `brand` steps beside them (OKLCH lightness 0.36 for `olive.800`, `sand.800` 0.36; 0.45 for `olive.700`, `sand.700` 0.45). The dark band's dark fill is `cocoa.925` `#2A1A12`, between `cocoa.900` (OKLCH lightness 0.27) and `cocoa.950` (0.23) at 0.24, numbered by lightness. Every other slot points at an existing step.
