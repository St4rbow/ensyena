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

## The donut palette

Eight hues, the owner's choice, used exactly as given in both modes:

| Slot | Hex | | Slot | Hex |
|---|---|---|---|---|
| 1 | `#EE3251` crimson | | 5 | `#9FF945` lime |
| 2 | `#32EECF` turquoise | | 6 | `#F10EB3` magenta |
| 3 | `#EECF32` yellow | | 7 | `#E5EE86` pale yellow |
| 4 | `#3251EE` blue | | 8 | `#9F45F9` purple |

**The order is what was worked out, not the hues.** Slices are drawn largest first, so
this sequence is the ring the reader sees, and two measured constraints shaped it.
Purple beside blue collapses to ΔE 2.7 under protanopia, where they are one colour, so
they sit at opposite ends. Three of the eight are yellow-greens — the yellow, the pale
yellow and the lime — so they are spread rather than left in a run. Warm and cool
alternate as a result, and every neighbouring pair clears the floors in both modes,
including the eighth closing back onto the first at ΔE 29.3.

The ring now holds one slice per colour, so up to eight categories keep their own
identity before the tail folds.

**This palette is built for a dark ground.** On the dark card the eight run 3:1 to
14:1; on white, four of them sit near 1.3:1 and read as pale washes rather than
colours. Nothing is lost by it: every slice is named, shared and totalled in the list
beside the chart, so identity never rests on the fill.

### The line chart takes blue and orange

Green against orange is the obvious reading — green means money in elsewhere in the app
— but it measures **ΔE 4.6 under deuteranopia**, two lines a red-green colour-blind
reader cannot separate at all. Blue against orange measures **23.0**, and both are
colours from the same six. The legend names the series and expense stays dashed, so
nothing rests on hue either way.

### Elsewhere

The line chart keeps green against amber, both validated, expense dashed so hue is
never the only cue. Each stat card carries its measure's colour as a rule down its
edge — income green, expense amber, savings rate teal — so the three are told apart
before their labels are read.

## Chart colours are computed, never chosen

Across the three recolours the validator rejected: a green-against-graphite series pair
at ΔE 3.4 under deuteranopia, a rose-beside-amber ordering, and a teal that read as
grey. None of those would have been caught by eye.
