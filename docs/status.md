# Status and brand semantic tokens

A component reads a semantic token, never a ramp stop (`--danger-600`, `--sand-400`, `--brand-700`). The semantic layer is remapped per theme, so a rebrand or the dark theme restyles every status surface in one place.

## Status layer

Four statuses (`success`, `warning`, `danger`, `info`), six tokens each. CSS names are `--status-<s>-<part>`; Swift names are `status<S><Part>` (for example `statusDangerOnSolid`).

| Part | Use | Contrast rule |
|---|---|---|
| `bg` | Tint behind a message, badge or row | Ground for `text` |
| `border` | Border of that tint | None (decorative edge) |
| `text` | Text and icons on the tint, the card or the page | 4.5:1 on `bg`, `surface.card` and `surface.page` |
| `solid` | Solid fill: filled badge, dot, bar | 3:1 on `surface.card` |
| `on-solid` | Text and icons on `solid` | 4.5:1 on `solid` |
| `edge` | A shape on a track or a border: a progress fill, an outline, an icon alone | 3:1 on `surface.page`, `card`, `elevated`, `sunken`, `track` and `border.default` |

`tests/status.test.mjs` checks every pair in light, dark, and both Increase contrast modes. `tests/accent-family.test.mjs` also checks each `text` at 4.5:1 on the selection tint (`accent.subtle`, a selected row) for every sample accent, in the same four modes. In dark, `bg`, `border` and `text` take different values from light: the tint turns dark and the text turns light.

`edge` is the `solid` colour in light and dark. With Increase contrast `border.default` becomes the control edge (`#948A74` light, `#7C725E` dark), where `solid` reads 1.7 to 2.0:1, so `edge` has its own values there. `npm run contrast` checks every pair in the four modes:

| Status | Light, increased | On the border | Dark, increased | On the border |
|---|---|---|---|---|
| `success` | `#004816` | 3.17:1 | `#97ECA3` | 3.35:1 |
| `warning` | `#622600` | 3.42:1 | `#FFCC98` | 3.24:1 |
| `danger` | `#720307` | 3.55:1 | `#FFC7C2` | 3.21:1 |
| `info` | `#003979` | 3.30:1 | `#B9DBFF` | 3.31:1 |

3:1 on that border leaves only very dark or very pale colours, so `warning` and `danger` come close there: 6 apart in OKLab (times 100). The word or icon beside the shape carries the difference.

`info` came in v0.5.0, the fourth status. Its ramp (`info.100`, `.300`, `.600`, `.on-dark`, `.contrast`) follows the other statuses, but components read `status.info.*`, not the ramp.

Note: status border is decorative; a component that shows status by its outline alone uses `status-<s>-solid` for the outline. Where that outline sits on a track or a border, `status-<s>-edge` keeps 3:1 with Increase contrast too.

Never signal a status by colour alone: pair `text` or `solid` with a word or an icon.

## Brand and sand mappings

Where a ramp stop was used raw, use the semantic token that already exists, or one of the six added here.

| Raw stop | Use instead |
|---|---|
| `brand-50`, `cream-50` | `accent.subtle` |
| `brand-100`, `brand-200`, `peach-200` | `accent.subtle-border` |
| `brand-700`, `cocoa-700`, `cocoa-900` | By meaning: `text.link` for a link, `focus.ring-color` for a focus ring, `accent.subtle-fg` for text on an accent tint |
| `brand-600` (a Toast info icon) | `status.info.text`; info is a status now. A copper shape or icon on a light surface (the edge of an accent fill, a check mark, a progress fill) is `accent.edge`, not raw `brand-600` |
| `brand-300` | `accent.soft` (fill, not text); `accent.subtle-fg` for text |
| `brand-500`, `caramel-500` | `accent.warm` (a mark, not text; pair with a label) |
| `brand-800` | `surface.brand-hover` |
| `brand-900`, `brand-950` | `surface.brand`, `accent` |
| `sand-200` | `surface.track` (progress track, step line) or `border.default` |
| `sand-300` | `border.strong` |
| `sand-400` | `border.hover` (hover border, quiet separator) |
| `sand-400` on a disabled control | `text.disabled` |
| `sand-500` | `border.control` |
| `sand-700`, `sand-750` | `text.secondary` |
| `success-500` (an Avatar presence badge) | `status.success.solid` (3:1 on the card) |
| `success-100` (also warning, danger) | `status.<s>.bg` |
| `success-300` (also warning, danger) | `status.<s>.border` |
| `success-600` (also warning, danger; `danger-700` too) | `status.<s>.text` for text and icons, `status.<s>.solid` for a fill |
| `success-on-dark` (also warning, danger) | `status.<s>.text` |
| `success-contrast` (also warning, danger) | `status.<s>.on-solid` |

Added: `border.hover`, `surface.track`, `surface.brand-hover`, `text.disabled`, `accent.warm`, `accent.soft`.

`accent.warm` is 2.99:1 on a white card, so it is a mark, never the only carrier of meaning and never a control's only edge ([where it is used](glass.md#the-accent)).

## Loop durations

`dur.loop` (1400 ms) and `dur.loop-slow` (1600 ms) are one turn of a looping animation: a skeleton pulse, a pending row, a shimmer, a status ring. They are in CSS, JS and Swift. Unlike other durations they have no reduced-motion value, because a loop is never shortened. A loop that signals loading (a skeleton, a pending row, a loader) keeps running under reduced motion, since a frozen one reads as a hung page; a shimmer sweep becomes an in-place pulse over `dur.loop-slow`. A loop that does not signal loading stops: the consumer removes the animation inside `prefers-reduced-motion: reduce` (Glamor: `reduceMotion`).
