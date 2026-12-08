# Terminal colours

`terminal.*` are the colours of a terminal session drawn by an Efolusi product: the ground, the text, the cursor, the selection and the sixteen ANSI colours. CSS names are `--terminal-<name>`; Swift names are `GlamorTokens.Color.terminal<Name>` (`terminalBrightRed`).

| Token | Role | Contrast rule |
|---|---|---|
| `terminal.bg` | The ground: `surface.subtle` in light, `surface.page` in dark | none (it is the ground) |
| `terminal.fg` | Text: `text.primary` | 4.5:1 on `terminal.bg` |
| `terminal.dim` | Faint text (SGR 2): `text.muted` | 4.5:1 on `terminal.bg` |
| `terminal.cursor` | The cursor: `accent.edge` | 3:1 on `terminal.bg` |
| `terminal.selection` | The fill behind selected text: the cursor colour at 20% in light, 25% in dark | `terminal.fg` 7:1 on it |
| `terminal.black` to `terminal.white`, `terminal.bright-black` to `terminal.bright-white` | ANSI colours 0 to 15 | 4.5:1 on `terminal.bg` |

## Rules

- A command line and an app print with the same sixteen, so a command's colours read the same in a terminal and in the app.
- The meaning of the four that carry one is fixed: red is an error (as `danger`), green is done (as `success`), yellow is a warning (as `warning`), cyan is a host name. Directories and links are blue.
- A terminal colour a person sets themselves wins over these defaults.
- `tests/category-terminal.test.mjs` checks every contrast rule in light and dark.
