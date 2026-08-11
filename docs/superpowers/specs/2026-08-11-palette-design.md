# The ledger, in colour

- Date: 2026-08-11
- Status: built and verified
- Supersedes the four blues in `2026-08-09-ensyena-app-design.md`, and two schemes
  tried and rejected the same day

## Two failures worth recording

**Neutral graphite.** Chrome in greys, colour only for income and alerts. Correct,
measured, and lifeless. Colour held back that far stops being restraint and becomes
absence.

**Petrol green and amber.** Richer, but still one hue family wearing the chrome while
the data stayed grey.

Both made the same mistake: they coloured the frame and left the content plain. Colour
that makes a dashboard feel alive without turning loud belongs in the **data**, where
every hue names a real thing.

## The rule

| Where | Colour |
|---|---|
| Chrome | Quiet — warm paper, ink text, a white rail in light and near-black in dark |
| Teal | The app's own colour: buttons, links, anything you can press |
| Green | Money coming in |
| Red | A mistake, or an action that cannot be undone |
| Six hues | One per spending category |

Money out keeps the text colour in the interface — it is what a ledger is mostly made
of — and takes amber only in the charts, where a second series needs a second identity.

## Tokens

| Token | Light | Dark |
|---|---|---|
| bg | `#FAF9F7` | `#101014` |
| surface | `#FFFFFF` | `#17171A` |
| tint | `#EFEDE9` | `#232329` |
| text | `#1A1A1E` | `#ECECEF` |
| muted | `#6A6870` | `#9A9AA3` |
| primary | `#0F6F66` | `#3FB5A8` |
| income | `#15803D` | `#3BB273` |
| danger | `#B3261E` | `#F2B8B5` |
| sidebar | `#FFFFFF` | `#0C0B10` |

Worst text pairing 5.02:1, the rest to 17.4:1.

## The category palette

Six hues, none of which belongs to the theme: teal is the app's own colour and green
means money coming in, so neither appears among the categories and a slice can never be
mistaken for a control or for income.

| Slot | Hue | Light | Dark |
|---|---|---|---|
| 1 | amber | `#B45309` | `#CE7C22` |
| 2 | blue | `#0369A1` | `#3E9BD4` |
| 3 | rose | `#BE185D` | `#DE5C88` |
| 4 | indigo | `#4338CA` | `#7A73E0` |
| 5 | sienna | `#9A3412` | `#C4633A` |
| 6 | violet | `#7E22CE` | `#A874D8` |

**The order is the ring the reader sees**, since slices are drawn largest first. Every
neighbouring pair in it — including the sixth closing back onto the first — clears the
floors in both modes. The arrangement is not decorative: rose beside amber measures
ΔE 14.4 for normal vision, rose beside sienna 12.4, and violet beside blue collapses to
ΔE 0.8 under deuteranopia, where purple and blue are the same colour. Rose sits between
the blues and the warm hues are held apart by them precisely to avoid those meetings.

### Colour follows size, not the category name

An earlier version keyed the colour to the category name so a category would keep its
hue between months. Measuring that honestly meant testing *every* pair, since any two
slots could then meet — and it failed: amber against sienna at ΔE 9.0, indigo against
violet at 0.7 under protanopia. Beyond about three hues no ordering clears an all-pairs
test, which the method itself documents.

So the trade was made deliberately. One month is on screen at a time and every slice is
named beside it with its share and amount, so legibility inside the ring is worth more
than a category keeping the same hue between months.

### Elsewhere

The line chart keeps green against amber, both validated, expense dashed so hue is
never the only cue. Each stat card carries its measure's colour as a rule down its
edge — income green, expense amber, savings rate teal — so the three are told apart
before their labels are read.

## Chart colours are computed, never chosen

Across the three recolours the validator rejected: a green-against-graphite series pair
at ΔE 3.4 under deuteranopia, a rose-beside-amber ordering, and a teal that read as
grey. None of those would have been caught by eye.
