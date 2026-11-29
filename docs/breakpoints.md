# Breakpoints

`breakpoint.<step>` is the viewport width scale: four named steps for new layout work. Swift names are `breakpoint<Step>` (`breakpointXs`); in CSS they are `--breakpoint-xs` to `--breakpoint-lg`.

| Token | Width | Reads as |
|---|---|---|
| `breakpoint.xs` | 480px | A narrow phone |
| `breakpoint.sm` | 640px | A large phone, a small tablet |
| `breakpoint.md` | 768px | A tablet in portrait |
| `breakpoint.lg` | 1024px | A small laptop |

## In CSS the width stays a number

CSS cannot read a custom property inside a media query: `@media (min-width: var(--breakpoint-md))` is not valid. A stylesheet writes the width as a literal, and the token is what scripts, docs and Swift read. The two spellings of a step:

- from the step up: `min-width: 768px`
- the width just below it: `max-width: 767px` (the step minus one pixel)

`tests/breakpoints.test.mjs` fails a width in the generated CSS or in the mode blocks of `tokens.json` that is neither of those. A consumer runs the same check over its own stylesheets with the values from `tokens.json`.

## Rules

- New work that switches layout by viewport width uses a step. A width that is the size of a component, not of the screen, is a container query or `min()` and `clamp()` on its own width; this scale does not govern it.
- A layout that already fits at another width keeps its edge in its own repo with the reason. Moving an edge onto a step changes the look between the two widths, so that is a look decision, not a rename.
- A new step changes `tokens.json`, this page and the CHANGELOG together, and is a release with a note to both consumers.

Container widths (`container.max`, `container.text`) are not breakpoints: they cap the content, whatever the viewport.
