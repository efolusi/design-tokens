# Terminal colours

`terminal.*` are the colours of a terminal session drawn by an Efolusi product: the ground, the text, the cursor, the selection and the sixteen ANSI colours. CSS names are `--terminal-<name>`; Swift names are `GlamorTokens.Color.terminal<Name>` (`terminalBrightRed`).

| Token | Role | Contrast rule |
|---|---|---|
| `terminal.bg` | The ground: `surface.subtle` in light, `surface.page` in dark | none (it is the ground) |
| `terminal.fg` | Text: `text.primary` | 4.5:1 on `terminal.bg` |
| `terminal.dim` | Faint text (SGR 2): `text.muted` | 4.5:1 on `terminal.bg` |
| `terminal.cursor` | The cursor: `accent.edge` | 3:1 on `terminal.bg` |
| `terminal.selection` | The fill behind selected text: `accent.subtle`, the same as a selected row | `terminal.fg` 7:1 and every terminal colour 3:1 on it |
| `terminal.black` to `terminal.white`, `terminal.bright-black` to `terminal.bright-white` | ANSI colours 0 to 15 | 4.5:1 on `terminal.bg` |

## Rules

- These tokens are shared, not native only: they are emitted to the web files as well as to Swift, because a web page can draw a terminal too. The library has no native-only marker.
- The brights do not get brighter. On a light ground every colour must hold 4.5:1, so `bright-red`, `bright-green`, `bright-yellow`, `bright-blue`, `bright-magenta` and `bright-cyan` equal their normal colour in both themes. `white` equals `bright-black` in light, and `bright-white` is the darker of the two whites there; in dark `bright-white` is the lighter. Do not expect a bright shade: the bold or bright attribute is told apart by weight, not by a lighter colour.
- A command line and an app print with the same sixteen, so a command's colours read the same in a terminal and in the app.
- The meaning of the four that carry one is fixed: red is an error (as `danger`), green is done (as `success`), yellow is a warning (as `warning`), cyan is a host name. Directories and links are blue.
- A terminal colour that someone sets themselves wins over these defaults.
- `tests/category-terminal.test.mjs` checks every contrast rule in light and dark.
