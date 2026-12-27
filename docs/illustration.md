# The stage and illustration colours

`surface.stage` is the ground behind a large illustration at the top of a landing page. `illustration.*` are the colours an isometric line drawing is made of: one ink for every line, three faces for a plain object and three for the accent object, the one thing the drawing is about. CSS names are `--surface-stage` and `--illustration-<name>`; Swift names are `GlamorTokens.Color.surfaceStage` and `GlamorTokens.Color.illustration<Name>` (`illustrationFaceTop`).

| Token | Light | Dark | Use |
|---|---|---|---|
| `surface.stage` | `brand.100` `#F4E9D2` | `#2A1D15` | The ground behind the drawing |
| `illustration.ink` | `sand.950` `#1E1A14` | `#F3EFE7` | Every line: the edges of every object |
| `illustration.face-top` | `#FFFFFF` | `#26201B` | The top face of a plain object |
| `illustration.face-left` | `#EDE9E1` | `#3A322A` | The left face of a plain object |
| `illustration.face-right` | `sand.300` `#D5CFC0` | `#453C31` | The right face of a plain object |
| `illustration.accent-top` | a light step of the accent, `#E7B496` with the copper | the same | The top face of the accent object |
| `illustration.accent-left` | the accent, `#CD8F69` with the copper | the same | The left face of the accent object |
| `illustration.accent-right` | a dark step of the accent, `#7A4E2B` with the copper | the same | The shaded right face of the accent object |

## Rules

- A drawing takes only tokens, never its own hex values, so it changes theme with the page. Its objects take these colours. The small parts on and around them take the page's own tokens: `accent` for a path or a dot that leads the eye, `surface.sunken` for the top of a low slab, `surface.code` with `tone.copper.edge` for the screen of a device and `text.code` for the lines on it, and the `status.*.text` colours for a status light.
- A drawing's shadow is one `drop-shadow()` on the whole drawing, not a token of the shadow scale (those are lists with a spread, made for boxes). Its colour is `illustration.accent-right` at 16 percent, written with the token: `filter: drop-shadow(0 18px 28px color-mix(in srgb, var(--illustration-accent-right) 16%, transparent))`. There is no shadow or glow token for drawings.
- The plain faces have the values of `surface.card`, `border.default` and `border.strong`, written out instead of pointing at them. A border or a card can then change, or turn into a 3:1 edge with Increase contrast, without repainting every drawing.
- The accent faces are the same in light and in dark. `accent-right` stays brown in dark, where `text.link` turns light.
- A card on the stage is `surface.card`, not a tone card: in light the stage is the fill of `tone.sand` and `tone.peach`.
- The stage stands 1.16:1 off the page in light and 1.08:1 in dark. It is a large decorative ground, so it has no outline; its rounded shape and the drawing show where it is.
- A drawing never carries meaning on its own: a label, a chip or the text beside it says what it shows.

## Contrast

Measured with the WCAG 2 formula by `scripts/check-contrast.mjs`, which fails the build below the limit. `tests/page-surfaces.test.mjs` checks the same pairs and that every value is the approved one.

| Pair | Limit | Light | Dark | Light, increased | Dark, increased |
|---|---|---|---|---|---|
| `text.primary` on `surface.stage` | 4.5:1 | 14.37 | 14.25 | 14.37 | 14.25 |
| `text.secondary` on `surface.stage` | 4.5:1 | 6.55 | 9.66 | 6.55 | 9.66 |
| `text.muted` on `surface.stage` | 4.5:1 | 5.01 | 6.18 | 6.55 | 9.66 |
| `text.link` on `surface.stage` | 4.5:1 | 5.91 | 7.56 | 5.91 | 7.56 |
| `focus.ring-color` on `surface.stage` | 3:1 | 5.91 | 7.56 | 5.91 | 7.56 |
| `illustration.ink` on `illustration.face-top` | 3:1 | 17.31 | 14.03 | 17.31 | 14.03 |
| `illustration.ink` on `illustration.face-left` | 3:1 | 14.30 | 10.97 | 14.30 | 10.97 |
| `illustration.ink` on `illustration.face-right` | 3:1 | 11.14 | 9.42 | 11.14 | 9.42 |
| `illustration.ink` on `surface.stage` | 3:1 | 14.37 | 14.25 | 14.37 | 14.25 |
| `illustration.ink` on `surface.card` | 3:1 | 17.31 | 14.03 | 17.31 | 14.03 |

The ink holds 3:1 against every plain face and against both grounds a drawing sits on, so the outline of every object, the accent object too, stands off its ground. Inside the accent object the ink is not held to 3:1: it measures 9.37, 6.37 and 2.43 on the top, left and right face in light, and 1.61, 2.37 and 6.20 in dark. Those lines split one copper solid into its faces; the shape is already drawn by the outline against the stage or the card.
