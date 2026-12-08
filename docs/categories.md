# Category colours

`category.1` to `category.9` are nine colours for telling kinds of thing apart: the glyph on an icon tile, a tag, a legend dot. CSS names are `--category-<n>`; Swift names are `GlamorTokens.Color.category<N>` (`category1`).

| Token | Light | Dark |
|---|---|---|
| `category.1` | `#2F6BFF` | `#5B8CFF` |
| `category.2` | `#8250DF` | `#A77BFF` |
| `category.3` | `#0087AB` | `#40ABD0` |
| `category.4` | `#0D8E81` | `#2EC4B6` |
| `category.5` | `#4F5BD5` | `#7C88FF` |
| `category.6` | `#88801D` | `#ABA447` |
| `category.7` | `#B02A7A` | `#F472B6` |
| `category.8` | `#247A43` | `#45C46A` |
| `category.9` | `#808086` | `#8A90A6` |

## Rules

- A category colour is a glyph or a dot, never text. Its tile is the same colour at 12% over the surface (`opacity.tint`).
- A category colour is not a status: a kind is not a state. A word or an icon name sits beside it, so colour is never the only cue.
- Each holds 3:1 as a glyph on its 12% tile over `surface.page`, `panel`, `card`, `card-hover`, `sunken` and `subtle`, in light and dark. `tests/category-terminal.test.mjs` checks it.
- No category (except the neutral `category.9`) sits within 15 degrees of the copper accent hue, so a kind is never read as the accent. The same test checks it.
- A product maps its own kinds onto the numbers. The numbers carry no product meaning.
