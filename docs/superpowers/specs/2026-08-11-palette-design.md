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

## The chart palette

The six hues are the owner's choice and are used exactly as given:

`#1F4E79` `#2F75B5` `#5B9BD5` `#ED7D31` `#A5A5A5` `#70AD47`

| Slot | Light | Dark |
|---|---|---|
| 1 | `#2F75B5` | `#2F75B5` |
| 2 | `#A5A5A5` | `#A5A5A5` |
| 3 | `#1F4E79` | `#3378B8` |
| 4 | `#ED7D31` | `#ED7D31` |
| 5 | `#5B9BD5` | `#5B9BD5` |
| 6 | `#70AD47` | `#70AD47` |

**The order is what was worked out, not the hues.** Slices are drawn largest first, so
this sequence is the ring the reader sees. Three of the six are blues and a fourth is a
neutral grey, which makes arrangement do real work: mid blue beside pale blue measures
ΔE 12.2 for normal vision, and grey beside pale blue 12.0 — both under the floor of 15.
Blues and non-blues therefore alternate and grey is held away from the pale blue. Every
neighbouring pair now clears the floors in both modes, including the sixth closing back
onto the first at ΔE 26.5.

Dark mode keeps all six except the darkest navy, which sits at 2.06:1 against a
near-black card — effectively invisible. It is lightened along its own hue to `#3378B8`,
which clears 3:1 and stays 20.3 clear of the grey.

Four of the light values fall below 3:1 on white. That is inherent to the palette and is
covered the way the method prescribes: every slice is named, shared and totalled in the
list beside the chart, so nothing depends on telling two colours apart.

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
