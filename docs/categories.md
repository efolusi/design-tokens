# Category colours

`category.1` to `category.9` are nine colours for telling kinds of thing apart: the glyph on an icon tile, a tag, a legend dot. CSS names are `--category-<n>`; Swift names are `GlamorTokens.Color.category<N>` (`category1`).

| Token | Light | Dark |
|---|---|---|
| `category.1` | `#0059AF` | `#86BAFC` |
| `category.2` | `#D9376D` | `#FEB2C2` |
| `category.3` | `#928409` | `#D4C766` |
| `category.4` | `#A847EE` | `#A174CB` |
| `category.5` | `#0B83A7` | `#17B2E1` |
| `category.6` | `#86346E` | `#FE76D4` |
| `category.7` | `#725EC2` | `#C9C2FE` |
| `category.8` | `#772FDD` | `#945EF9` |
| `category.9` | `#808086` | `#8A90A6` |

## Rules

- The numbers are interchangeable slots, not meanings. A product maps its own kinds onto them and keeps the mapping in its own code. Numbers are used here, and not roles, because a legend needs slots that carry no meaning of their own.
- A category colour is a glyph or a dot, never text. Its tile is the same colour at 12% over the surface (`opacity.tint`).
- A category colour is not a status: a kind is not a state. None sits near the accent or a status colour (see the distances below), and a word or an icon name always sits beside it, so colour is never the only sign. The distances make the colours easier to tell apart; they do not replace the word or the icon.
- Each holds 3:1 as a glyph on its 12% tile over `surface.page`, `panel`, `card`, `card-hover`, `sunken` and `subtle`, in light and dark. `scripts/check-contrast.mjs` and `tests/category-terminal.test.mjs` check it.

## Distances

Distance is OKLab times 100. The test measures every pair of the nine, and each of the nine against the accent (`accent._` and `accent.edge`) and the solid and text colours of `success`, `warning` and `danger`, in light and in dark, in four views: normal vision and a simulation of protan, deutan and tritan vision (Machado 2009, full severity).

| View | Smallest distance allowed |
|---|---|
| Normal vision | 8 |
| Protan, deutan and tritan | 4 |

A deficient view loses a whole axis of colour, so it needs less than normal vision. Four is near the point where two colours can still be told apart side by side; it is not a promise that a person will name them apart. Three of the nine are purples (`category.4`, `7` and `8`): they differ in lightness and chroma, not in hue, so they are the pairs to give a word or an icon first.
