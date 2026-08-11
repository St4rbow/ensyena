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

### The line chart: emerald in, red out, blue for what is left

Three series now, net balance beside income and expense, in the colours the owner asked
for and the ones most readers already know without being told.

| series | light | dark |
|---|---|---|
| income | `#047857` | `#1B9B71` |
| expense | `#DC2626` | `#DD5757` |
| net balance | `#2563EB` | `#4589DB` |

Green against red is the hardest pair there is for a red-green colour-blind reader, so
the steps were chosen for the widest separation those two hues allow: **ΔE 8.6 under
protanopia** in light and **6.4 under deuteranopia** in dark. The dark figure sits in
the 6–8 band, which is legal only when something other than hue carries the series. Two
things do. The lines are drawn solid, dashed and dotted, and the legend names all three.

Net balance goes below zero in any month that spends more than it earns, so a zero
reference line was added for the negative stretch to be read against.

**The expense red and the danger red now sit close in hue.** Expense is `#DC2626` at
4.83:1 on white; the reserved `--danger` is `#B3261E` at 6.54:1. They never appear in
the same place — danger belongs to destructive controls, expense to a chart series and a
card rule — but they are no longer told apart by hue alone, and that is a deliberate cost
of the requested colour rule.

### Elsewhere

Each stat card carries its measure's colour as a rule down its edge — income emerald,
expense red, savings rate teal — so the three are told apart before their labels are
read. The card accents are the chart colours themselves, so a card and its line agree.

## Chart colours are computed, never chosen

Across the three recolours the validator rejected: a green-against-graphite series pair
at ΔE 3.4 under deuteranopia, a rose-beside-amber ordering, and a teal that read as
grey. None of those would have been caught by eye.
