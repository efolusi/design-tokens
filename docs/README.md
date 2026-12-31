# Documentation

One file per token group, plus how a consumer reads the tokens and how a release is made.

| File | What it covers |
|---|---|
| [consumers.md](consumers.md) | How to read the tokens on each platform: the name rule, the modes, the accent family, and the three consumers |
| [tokens.md](tokens.md) | Every token with its CSS name, Swift name, value and use, and the palette as a picture (generated) |
| [releasing.md](releasing.md) | The maintainers' release and release-candidate steps |
| [glass.md](glass.md) | The warm glass palette, `glass.strength` and the material derived from it, the fallbacks, the rules for components |
| [status.md](status.md) | The status layer, the brand and sand mappings, the loop durations |
| [severity.md](severity.md) | The six severity colours for findings: a mark and a chip per level, and their gates |
| [motion.md](motion.md) | The motion scale, what each moment means, one table of web and native motion per component, the reduced-motion rule and the renames |
| [sizes.md](sizes.md) | The font size steps, the control heights and the steps for product pages |
| [breakpoints.md](breakpoints.md) | The four viewport width steps (`breakpoint.xs` to `breakpoint.lg`) and why CSS keeps the width as a literal |
| [tones.md](tones.md) | The marketing card tones, the strong band and the dark band, with their measured contrast |
| [illustration.md](illustration.md) | The stage behind a hero illustration and the colours an illustration is drawn with |
| [categories.md](categories.md) | The nine category colours for telling kinds of thing apart |
| [terminal.md](terminal.md) | The colours of a terminal session: ground, text, cursor, selection and the sixteen ANSI colours |

Elsewhere in the repository: [scripts/README.md](../scripts/README.md) lists the build, contrast, release and release-candidate scripts; [tokens/README.md](../tokens/README.md) lists the generated exports; `assets/design-tokens.svg` is the logo, one colour and shape only, painted through a CSS mask.
