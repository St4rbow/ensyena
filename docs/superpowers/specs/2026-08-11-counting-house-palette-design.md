# The counting-house palette

- Date: 2026-08-11
- Status: built and verified
- Supersedes the four blues in `2026-08-09-ensyena-app-design.md`, and a neutral
  graphite scheme tried the same day and rejected as too austere

## The idea

Deep petrol green for the structure, warm paper for the ground, amber for the things
worth looking at twice.

Green because money is the subject, but held at a depth that reads as an institution
rather than a receipt. Amber because a page of one hue is a page nobody reads — the
first attempt at this recolour was almost monochrome graphite, and it was correct and
lifeless.

| Colour | Means |
|---|---|
| Petrol | The structure: rail, actions, anything you can press |
| Green | Money coming in |
| Amber | Money going out, wherever it needs its own identity |
| Red | A mistake, or an action that cannot be undone |
| Ink | The figures themselves |

Inside the interface, money out wears the text colour: it is what a ledger is mostly
made of, and spending a hue on the ordinary case leaves nothing to mark the exception.
It takes amber only in the charts, where a second series needs a second identity.

## Tokens

| Token | Light | Dark |
|---|---|---|
| bg | `#F6F5F1` | `#0B1413` |
| surface | `#FFFFFF` | `#12201F` |
| tint | `#ECEAE3` | `#1B2B29` |
| text | `#14201F` | `#E8EDEB` |
| muted | `#5C6B69` | `#93A5A1` |
| primary | `#0F4C4A` | `#6FC2AE` |
| income | `#0F7B57` | `#33AC84` |
| accent | `#B26B00` | `#BE8535` |
| danger | `#A32218` | `#F2B8B5` |
| sidebar | `#0C3230` | `#071110` |
| scrim | petrol ink at 55% | black at 70% |

Every text pairing was measured. The worst is muted text on the page at 5.12:1, above
the 4.5:1 floor; the rest run to 16.7:1.

## Charts

| Mode | Income | Expense |
|---|---|---|
| Light | `#0F7B57` | `#B26B00` |
| Dark | `#33AC84` | `#BE8535` |

Both pairs clear all six checks in their own mode. Expense stays dashed, so hue is
never the only cue.

The donut is entirely money going out, so it takes the same amber as an ordinal ramp,
deepest for the largest share:

| Mode | Largest → smallest |
|---|---|
| Light | `#8A5410` `#9C651C` `#AD7629` `#BC883F` `#C99A5C` `#D4AC7E` |
| Dark | `#F2DCBB` `#DFC49E` `#C9A97F` `#B08E63` `#95744A` `#7A5B34` |

The light ramp began three steps darker and was raised: with one category at 74% of the
month, most of the ring was a single deep brown and the chart read as mud. The current
anchor keeps the same monotone lightness and 2:1 floor while landing on bronze.

## Notes for the next change

- The rail and the page are close in dark mode by design; the hairline border on the
  `aside` is what keeps that edge legible. Do not remove it.
- Chart colours are computed, never chosen by eye. Two candidate pairs were rejected by
  the validator during this work, one of them at ΔE 3.4 under deuteranopia.
- The logo is navy and now sits outside the palette. The owner asked for that
  explicitly; it reads as the one cool object on a warm page.
