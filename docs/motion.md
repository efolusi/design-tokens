# Motion

The shared motion scale: durations, curves, distance steps, enter scales and holds. Web (Meridian) reads it from `tokens/web/effects.css`; native (Glamor) reads the same numbers from `tokens/native/GlamorTokens.swift`. Source: the `dur`, `ease`, `shift`, `hold` and `guard` groups and `motion.enter-scale` in `tokens.json`.

## Durations

| Token | CSS | Value | Use |
|---|---|---|---|
| `dur.fast` | `--dur-fast` | 120 ms | A symbol swap, a copied check, a hover or focus colour. Also the reduced-motion fade. |
| `dur.hover` | `--dur-hover` | 120 ms | A hover fill or colour on the web. An alias of `dur.fast`, so a hover is never a number of its own. Web only: a native hover follows the native app's own rule. |
| `dur.base` | `--dur-base` | 200 ms | Something arriving or leaving in place: a notice, a menu, a card state. |
| `dur.slow` | `--dur-slow` | 250 ms | A panel or drawer opening in place, and the exit of a modal. Only `dur.modal` is longer. |
| `dur.progress` | `--dur-progress` | 250 ms | A bar moving to a new value. Use the `linear` keyword with it: a keyword has no numbers to share. |
| `dur.indicator` | `--dur-indicator` | 300 ms | A tab, segment or selection marker travelling between two places. The one move longer than `dur.slow`, because it covers distance. Web only: `ease.enter`. Native tab and place switches are instant, so native has no indicator time. |
| `dur.modal` | `--dur-modal` | 400 ms | A modal, a drawer or a panel arriving. The one long duration, on web and native. |
| `dur.spin` | `--dur-spin` | 800 ms | One turn of a rotating loading spinner, with `linear`. |
| `dur.loop` | `--dur-loop` | 1400 ms | One turn of a looping pulse that signals loading (skeleton, pending row, loader). Keeps running under reduced motion at this duration, not shortened. |
| `dur.loop-slow` | `--dur-loop-slow` | 1600 ms | One turn of a slower loop that signals loading (shimmer, status ring). Use `linear` for a shimmer. Under reduced motion a loading shimmer becomes an in-place pulse over this duration. |

## Curves

All four are `cubic-bezier` with four numbers. Every enter, exit and state change takes an ease-out: `ease.enter` or `ease.exit`, one curve. The one exception is the thumb of the web switch, which takes `ease.emphasised`. Loops use `linear`. Web uses them as written. SwiftUI uses `Animation.timingCurve(x1, y1, x2, y2, duration:)` with the same numbers, so both platforms run one curve.

| Token | CSS | Curve | Use |
|---|---|---|---|
| `ease.standard` | `--ease-standard` | `.65, 0, .35, 1` | A pulse or a loop that runs both ways, such as a breathing dot. Not a state change: that takes `ease.enter` or `ease.exit`. |
| `ease.enter` | `--ease-enter` | `.22, 1, .36, 1` | Arriving: fast start, decelerates, no overshoot. |
| `ease.exit` | `--ease-exit` | `.22, 1, .36, 1` | Leaving: the same curve as `ease.enter`. An exit uses ease-out too. |
| `ease.emphasised` | `--ease-emphasised` | `.3, 1.04, .35, 1` | One clear moment: a toast landing, a counter finishing, the thumb of a web switch. Overshoots slightly. |

## Distance

`shift.sm`, `shift.md`, `shift.lg` and `shift.xl` are 4, 8, 16 and 32 points. They alias `space.1`, `space.2`, `space.4` and `space.8`, so they add no new numbers. `effects.css` refers to `--space-*`: load `spacing.css` with it (`tokens.css` and Meridian's `styles.css` already do).

| Token | CSS | Use |
|---|---|---|
| `shift.sm` | `--shift-sm` | A hover lift, a tooltip. |
| `shift.md` | `--shift-md` | How far an arriving thing travels. |
| `shift.lg` | `--shift-lg` | A drawer or card entering; a reveal-on-scroll lift. |
| `shift.xl` | `--shift-xl` | A long travel: a page or section transition, a sheet or side panel entering. |

## Enter scale

A surface that enters grows from a scale below 1. The larger the surface, the smaller the change, because a big surface scaling from 0.95 changes too much of the screen.

| Token | CSS | Value | Use |
|---|---|---|---|
| `motion.enter-scale.sm` | `--motion-enter-scale-sm` | 0.97 | A tooltip, a dropdown. |
| `motion.enter-scale.lg` | `--motion-enter-scale-lg` | 0.98 | A modal, a panel. |

`motion.press` (0.98) and `motion.lift` (1.012) are the press and hover scales of web controls, not enter scales. `motion.press-page` (0.96) is the press scale of a button on a product page (a landing or marketing page): app controls keep `motion.press`. All three are web only: native presses and hovers with a colour, so none is in `GlamorTokens.swift`.

## Exit pairing

An exit is one step shorter than its enter. Pick the exit duration from the enter duration:

- A fast enter (`dur.fast`, 120 ms) exits with `dur.fast`, 120 ms.
- A base enter (`dur.base`, 200 ms) exits with `dur.fast`, 120 ms.
- A slow enter (`dur.slow`, 250 ms) exits with `dur.base`, 200 ms.
- A modal enter (`dur.modal`, 400 ms) exits with `dur.slow`, 250 ms.

The fast enter is the floor: nothing is shorter than `dur.fast`, so it exits at the same 120 ms. The exit takes `ease.exit`, an ease-out, like every enter and state change.

## House values

- Press 0.98 and fast 120 are the house values. `motion.press` is 0.98 on every web control of an app screen, `motion.press-page` is 0.96 on the buttons of a product page, and `dur.fast` is 120 ms in both libraries. Native presses with a colour. A product does not pick its own press scale or hover time.
- Ease-out for every enter, exit and state change, except the thumb of the web switch (see Curves). Loops use `linear`: a skeleton, a shimmer, a spinner.
- On the web a hover takes `dur.hover`, which is `dur.fast`. A native hover follows the native app's own rule.
- Springs are for things with weight, and only on native: a sheet opening, a drag settling, a slider thumb. A colour or opacity change never takes a spring. A spring has `bounce` 0.

## Springs

There are no spring tokens. The web has no spring: it takes `ease.enter` at the same duration. A native spring is written with the duration of the matching `dur.*` token and `bounce` 0, as `Animation.spring(duration:bounce:)`, and stays inside the native app's own limits (Glamor's `base` and `slow` are such springs).

## Holds and delays

Behaviour constants, so a web skeleton and a native spinner wait the same time. They are not motion and do not change under reduced motion.

| Token | CSS | Value | Use |
|---|---|---|---|
| `hold.spinner-delay` | `--hold-spinner-delay` | 300 ms | Wait this long before showing a spinner or skeleton. |
| `hold.spinner-min` | `--hold-spinner-min` | 500 ms | Once shown, keep it at least this long. |
| `hold.confirm` | `--hold-confirm` | 1500 ms | How long a confirmation (a copied check) stays. |
| `hold.notice` | `--hold-notice` | 8000 ms | How long a self-dismissing notice stays. Only the notices allowed to dismiss themselves use it (see Notices). |
| `guard.click` | `--guard-click` | 300 ms | Ignore a second click this soon after the first. |

## Reduced motion

The rule every consumer follows:

- `dur.base`, `dur.slow`, `dur.indicator` and `dur.modal` become the `dur.fast` fade, with no travel. `shift.*` is 0 and the enter scales are 1.
- Movement, scale and blur run only under `prefers-reduced-motion: no-preference`. Under `reduce`, an enter or an exit is an opacity cross-fade. The press scale stays: it is brief feedback, not travel.
- `dur.progress` becomes an instant jump. Shimmer and counters show the final state at once.
- `ease.emphasised` becomes `ease.standard`: it is the one curve that overshoots, and a bounce is motion. `ease.standard`, `ease.enter` and `ease.exit` stay as they are, because none of their control points leaves the 0 to 1 range.
- A transition that only moves, with no opacity change, is dropped.

Web: `effects.css` swaps the tokens (durations, shifts and the curve) inside `@media (prefers-reduced-motion:reduce)`, so a component does not write its own query. A JavaScript animation (a count-up, a smooth scroll) cannot read a CSS token swap: it checks `matchMedia('(prefers-reduced-motion: reduce)')` itself. Native: Glamor's `MotionToken.animation(reduceMotion:)` applies the same rule, including the curve swap (`easeEmphasised` becomes `easeStandard` when `reduceMotion` is on); the Swift output carries no reduced values.

## Rules for consumers

- Take a duration and a curve from the tokens. A literal duration or curve in a component is a bug.
- Animate `opacity` and `transform`. A `transition` on `width`, `height`, `top` or `left` makes the browser lay the page out on every frame. The one exception is the width of the web sidebar: the page beside it has to take the space, so the layout changes in any case.
- Hold the motion budget: product UI never runs longer than `dur.slow`, except a modal, a drawer or a panel arriving, which takes `dur.modal`, and a marker travelling between two places, which takes `dur.indicator`.
- A loop that signals loading keeps running under reduced motion, at its own duration and not shortened: a spinner (`dur.spin`), a skeleton or loader pulse (`dur.loop`), a shimmer, which becomes an in-place pulse over `dur.loop-slow`. A frozen one reads as a hung page. A loop that does not signal loading (a caret, a marquee, a growing ring, a decoration) stops. Native: a loading indicator keeps running, `reduceMotion` stops the rest.
- A notice follows the rules in Notices below.

## Meaning of each moment

A movement means the same thing on web and native. What moves may differ: the next table says how, per component.

| Moment | What it tells | Token |
|---|---|---|
| Enter | Something arrived, and from where | `dur.base` in place, `dur.modal` for a modal, drawer or panel on the web; `ease.enter` |
| Exit | It left; the exit is shorter than the enter | The step in Exit pairing; `ease.exit` |
| Press | The control took the press | Web: `motion.press` or a deeper fill over `dur.fast`. Native: a fill, at once |
| Hover | This can be used | Web: a colour over `dur.hover`. Native: a colour, at once |
| Loading | Work is still running | A spinner after `hold.spinner-delay`, kept for `hold.spinner-min`; a loop at `dur.spin`, `dur.loop` or `dur.loop-slow` |
| Done | It worked: a check mark, with a word | The symbol over `dur.fast`; the word at once |
| Failed | It did not work: a cross or an alert mark, with a word | The symbol over `dur.fast`; the word at once. The notice stays until someone dismisses it |
| Removed | The thing is gone from its place | An overlay or a notice takes its exit; a row in a list goes at once |

## Components on web and native

One row per component that moves on at least one platform. "Same" means the same movement and the same token. "Chosen" means the platforms differ on purpose, with the reason. Every web enter and exit is an opacity fade under reduced motion unless Reduced motion above says otherwise; native moves become a `dur.fast` fade.

| Component | Web (Meridian) | Native (Glamor) | Difference |
|---|---|---|---|
| Button | Press scales to `motion.press`; hover colour over `dur.hover` | Hover and press change the fill at once | Chosen: a Mac control answers with its fill and does not shrink |
| Button, loading | Spinner after `hold.spinner-delay`, at least `hold.spinner-min`, one turn per `dur.spin` | The system spinner, with the same `hold.spinner-delay` and `hold.spinner-min` | Chosen: the turn is the system's |
| Copy button | The icon becomes a check over `dur.fast`, back after `hold.confirm`; the word changes at once | The icon is replaced by a check over `dur.fast`, back after `hold.confirm` | Chosen: the native symbol replace is the system's own effect |
| Checkbox | The tick fades over `dur.fast` and grows over `dur.base`; press scales to `motion.press` | Changes at once | Chosen: selection is instant on native |
| Switch | The thumb travels over `dur.base` with `ease.emphasised` | The thumb jumps | Chosen: a setting is true on the first frame on native |
| Tabs | The underline travels over `dur.indicator` | The marker jumps | Chosen: switching places is frequent on native, so it is instant |
| Segmented control | The fill changes over `dur.fast` | The thumb jumps | Chosen: switching places is frequent on native, so it is instant |
| Sidebar | Its width folds over `dur.base` | A section's chevron turns and its rows fade over `dur.fast` | Chosen: web folds the whole bar, native folds one section |
| Accordion | The chevron turns over `dur.base` | None: a sidebar section is the native part that folds | Chosen: native has no accordion |
| Dialog and alert | Grows from `motion.enter-scale.lg` and fades over `dur.modal`; leaves over `dur.slow` | The system's sheet and alert motion | Chosen: the system's motion stays the system's |
| Sheet and drawer | Slides in over `dur.modal`, out over `dur.slow`, opaque | A sheet is the system's. A drawer slides from the trailing edge and fades over `dur.slow` | Chosen: nothing is longer than `dur.slow` in a native app |
| Menu | Scales from `motion.enter-scale.sm` and moves `shift.sm` over `dur.base`; leaves over `dur.fast` | The system's menu motion | Chosen: the system's motion stays the system's |
| Popover | Moves `shift.sm` over `dur.base`, fades over `dur.fast`; leaves over `dur.fast` | The system's popover motion | Chosen: the system's motion stays the system's |
| Tooltip | Scales from `motion.enter-scale.sm` over `dur.fast`; leaves over `dur.fast` | The system's tooltip | Chosen: the system's motion stays the system's |
| Command palette | Arrives as a dialog does; the selected row's fill changes over `dur.fast` | Opens and closes at once; the selection moves at once | Chosen: the palette is opened many times a day on native, so it never makes anyone wait |
| Notice | A toast rises and fades in over `dur.slow`; leaves over `dur.base` | A banner moves `shift.md` from above and fades over `dur.base`; leaves with a `dur.fast` fade | Chosen: a web toast floats at the page edge, a native banner sits above the content and pushes it |
| Approval card | Appears at once | Moves `shift.md` from below and fades over `dur.base`; ignores clicks for `guard.click` | Chosen: the native card arrives on its own, so it must not take a click meant for what was there |
| Progress bar | The fill moves over `dur.progress`, `linear` | The fill moves over `dur.progress`, `linear` | Same |
| Skeleton | Pulses over `dur.loop`, or a shimmer over `dur.loop-slow` | A shimmer over `dur.loop-slow`, after `hold.spinner-delay` | Chosen: native has the shimmer only |
| Table, loading rows | Bars pulse over `dur.loop` until the rows are there | A skeleton takes the place of the table; rows come and go at once | Chosen: native keeps one loading shape |
| Tool call | A glyph spinner, one turn per `dur.spin`; the chevron turns over `dur.base` | The spinner is replaced by a check or a cross over `dur.fast` | Chosen: the native symbol replace is the system's own effect |
| Status dot | A ring grows from the dot while the thing is live, where the page asks for it | Still | Chosen: on native only the spinner and the skeleton may loop |
| Card | On a product page a card that is a link rises on hover over `dur.base`; elsewhere its border changes over `dur.hover` | The fill and the shadow change at once | Chosen: a native hover is instant |

The table is the contract. Compared with the main branch of Meridian and Glamor on 2026-12-31, these parts still differ from it, and the part is what changes:

| Component | Platform | Today | Contract |
|---|---|---|---|
| Tabs | Web | The underline travels over `dur.base` | `dur.indicator` |
| Copy button | Web | The icon swaps at once and the check stays 1600 ms | `dur.fast`, then `hold.confirm` (1500 ms) |
| Table, loading rows | Web | The bars pulse over a literal 1.2 s | `dur.loop` |
| Notice | Native | The banner leaves over `dur.base` | `dur.fast` |

## Notices

`hold.notice` is only a number. These rules come with it, because every consumer builds its notices from this contract (WCAG 2.2.1 Timing Adjustable):

1. A notice with an action, an error, or anything the user must act on never dismisses itself.
2. A notice that does dismiss itself pauses while it is hovered or focused (keyboard users included) and while the window is not visible, and it has a visible dismiss control.
3. It is announced through a polite live region (`role="status"`, or one `role="log"` stack with `aria-live="polite"` that holds the notices, with no role on each notice, so nothing is announced twice), so a screen-reader user hears it within the hold.

## Renamed in 0.4.0

No alias is kept. Replace each name where you use it.

| Before | After | Value change |
|---|---|---|
| `--dur-med`, `dur.med` | `--dur-base`, `dur.base` | 160 → 200 ms |
| `--ease-out`, `ease.out` | `--ease-enter`, `ease.enter` | none |
| `--ease-in-out`, `ease.in-out` | `--ease-standard`, `ease.standard` | none |
| `--ease-spring`, `ease.spring` | `--ease-emphasised`, `ease.emphasised` | none |
| `--dur-fast` | `--dur-fast` | 100 → 120 ms |
| `--dur-slow` | `--dur-slow` | 240 → 250 ms |

Swift names follow the same rename: `durMed` is `durBase`, `easeOut` is `easeEnter`, `easeInOut` is `easeStandard`, `easeSpring` is `easeEmphasised`.

## Removed in 0.9.0

No alias is kept. Replace each name where you use it.

| Before | After | Value change |
|---|---|---|
| `--dur-long`, `dur.long` (web only) | `--dur-modal`, `dur.modal` (web and native) | 480 → 400 ms |

Swift: `durModal` is new (0.4 s); there was no `durLong`.
