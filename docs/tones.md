# Card tones and the strong band

Colours for the cards and the hero band of a product's marketing page. They sit beside the three older feature-card tones (`tone.peach`, `tone.band`, `tone.amber`), which keep their names and values.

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
| `olive` | `olive.900` `#2E2413` | `brand.100` | `sand.300` | `copper.400` | `sand.800` | `copper.300` | the fill | `sand.700` |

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

## Rules

- A card tone has the same values in light and in dark, except the outline. A row of tone cards then shows as many colours in light as in dark.
- The outline matters where a card is close to the page: `sand` on the light page and `cocoa` and `olive` on the dark page. Elsewhere it equals the fill and draws nothing. With Increase contrast every outline is `border.control`, a 3:1 edge against the page (3.30:1 light, 3.72:1 dark), as `border.default` becomes for every other card.
- Some tones share a fill: `sand` and `peach` in both themes; in dark, `olive` and `amber`, and `cocoa` and `band`. Do not put such a pair side by side. The older tones (`peach`, `band`, `amber`) carry only `fill` and `on-fill`; the card tones carry all seven slots.
- An icon disc takes the `disc` and `on-disc` of its own card, never a colour from another tone.
- A tone is not a status and not a category. Colour is never the only sign: a card has a title.
- `cocoa` and `olive` are the two dark grounds. They are 2.7 apart in OKLab (times 100), told apart side by side but not at a glance, so a page that uses both gives them different discs and titles. The other pairs are 8 or more apart.

## Contrast

Measured with the WCAG 2 formula by `scripts/check-contrast.mjs`, which fails the build below the limit. `tests/marketing-tones.test.mjs` checks the same pairs, the distances between the four fills and the warmth of the band in light.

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
| `tone.olive.on-fill` on `tone.olive.fill` | 4.5:1 | 12.65 | 12.65 | 12.65 | 12.65 |
| `tone.olive.muted` on `tone.olive.fill` | 4.5:1 | 9.81 | 9.81 | 9.81 | 9.81 |
| `tone.olive.edge` on `tone.olive.fill` | 3:1 | 7.05 | 7.05 | 7.05 | 7.05 |
| `tone.olive.on-disc` on `tone.olive.disc` | 3:1 | 5.80 | 5.80 | 5.80 | 5.80 |
| `tone.band-strong.on-fill` on `tone.band-strong.fill` | 4.5:1 | 9.37 | 12.06 | 9.37 | 12.06 |
| `tone.band-strong.muted` on `tone.band-strong.fill` | 4.5:1 | 5.80 | 9.35 | 5.80 | 9.35 |
| `tone.band-strong.action` on `tone.band-strong.fill` | 3:1 | 9.37 | 5.35 | 9.37 | 5.35 |
| `tone.band-strong.on-action` on `tone.band-strong.action` | 4.5:1 | 14.37 | 6.37 | 14.37 | 6.37 |
| `tone.band-strong.edge` on `tone.band-strong.fill` | 3:1 | 5.80 | 4.25 | 5.80 | 4.25 |
| each `tone.<tone>.outline` on `surface.page`, Increase contrast | 3:1 | | | 3.30 | 3.72 |

## Palette steps added

Two card grounds became palette steps: `cocoa.800` `#3A2418` and `olive.900` `#2E2413`, the first step of a new `olive` group. Each was already a colour of the system written as a literal: `#3A2418` in the dark values of `surface.brand`, `field.1` and `accent.subtle` (which `terminal.selection` points at), and `#2E2413` in the dark value of `warning.100`. A step gives the tones a name to point at instead of a third copy. The nearest older steps are close (`cocoa.900` is 1.25 away in OKLab, times 100, and `sand.900` 2.46), but they are other colours: `#3A2012` is redder and `#2E2922` greyer, and the approved cards use the two values above. Pointing the older literals at the new steps is a separate change. Every other slot points at an existing step.
