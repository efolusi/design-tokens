# Severity colours

Released in v0.21.0 (2026-12-30). Earlier versions do not have them.

`severity.<level>.<part>` are the colours of six severity levels for findings: `critical`, `high`, `medium`, `low`, `info` and `unrated`. Each level has three parts:

| Part | Use |
|---|---|
| `solid` | A mark: a chart band, a bar, a dot, a legend key |
| `bg` | The ground of a chip |
| `text` | The word on that chip |

CSS names are `--severity-<level>-<part>` (`--severity-critical-solid`). Swift names are `GlamorTokens.Color.severity<Level><Part>` (`severityCriticalSolid`). The email file leaves them out: it keeps the notice roles only, under its size budget.

| Token | Light | Dark | Light, Increase contrast | Dark, Increase contrast |
|---|---|---|---|---|
| `severity.critical.solid` | `#B21E14` | `#FF9288` | `#B20903` | `#FF988E` |
| `severity.critical.bg` | `#EFD7D5` | `#371412` | `#EFD7D5` | `#371412` |
| `severity.critical.text` | `#B21E14` | `#FF9288` | `#8F0000` | `#FF988E` |
| `severity.high.solid` | `#A95329` | `#FFAC67` | `#AB4B17` | `#FFAF66` |
| `severity.high.bg` | `#EBD6C6` | `#311600` | `#EBD6C6` | `#311600` |
| `severity.high.text` | `#994418` | `#FFAC67` | `#7D1F00` | `#FFAF66` |
| `severity.medium.solid` | `#735100` | `#F1C126` | `#704D00` | `#F7D168` |
| `severity.medium.bg` | `#E2DAC3` | `#39361E` | `#E2DAC3` | `#39361E` |
| `severity.medium.text` | `#735100` | `#F1C126` | `#5F3C00` | `#F7D168` |
| `severity.low.solid` | `#1F54C2` | `#93B4FF` | `#1F54C2` | `#93B4FF` |
| `severity.low.bg` | `#CFD7E7` | `#172039` | `#CFD7E7` | `#172039` |
| `severity.low.text` | `#1F54C2` | `#93B4FF` | `#0134A1` | `#93B4FF` |
| `severity.info.solid` | `#056B63` | `#5FD2C1` | `#056B63` | `#5FD2C1` |
| `severity.info.bg` | `#CEE2DF` | `#062622` | `#CEE2DF` | `#062622` |
| `severity.info.text` | `#056B63` | `#5FD2C1` | `#004E47` | `#5FD2C1` |
| `severity.unrated.solid` | `#555048` | `#9F9788` | `#504B43` | `#A39B8C` |
| `severity.unrated.bg` | `#DFDCD5` | `#33312E` | `#DFDCD5` | `#33312E` |
| `severity.unrated.text` | `#555048` | `#A29A8B` | `#48433B` | `#C9C1B1` |

## Rules

- A severity colour is not a status. Use `status.*` for the state of a thing (saved, failed); use `severity.*` for how serious a finding is.
- Colour is never the only sign. The chip always shows the level's word, and a legend names every band.
- `text` is for the chip word only. Values, labels and legend words beside a mark use the text tokens.
- In light, `text` equals `solid` except for `high`, whose solid is too light for 4.5:1 text. Increase contrast keeps the chip grounds and darkens the text in light; in dark, it moves only what was short.

## Gates

`tests/severity.test.mjs` checks every gate in light, dark and both Increase contrast modes.

| Gate | Need |
|---|---|
| `solid` on `surface.page`, `card` and `sunken` | 3:1. Increase contrast: 4.5:1, and never below its base mode |
| `text` on its `bg` and on `surface.card` | 4.5:1. Increase contrast: 7:1 |
| Every pair of the six solids, OKLab times 100 | 8 in normal vision, 4 under protan, deutan and tritan simulation (Machado 2009, full severity; the same as [categories.md](categories.md#distances)) |
| Each `bg` against `accent.subtle`, for the copper, an olive, a teal and a vivid blue accent | 4, so a chip never reads as a selected row |

The chip grounds are not gated against each other: each chip carries its word.
