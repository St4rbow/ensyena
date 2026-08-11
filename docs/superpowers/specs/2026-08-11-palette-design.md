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
| Chrome | Quiet — warm paper, ink text, an ink-plum rail |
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
| sidebar | `#241F2E` | `#0C0B10` |

Worst text pairing 5.02:1, the rest to 17.4:1.

## The category palette

Jewel tones rather than primaries: chroma held back and lightness kept even is the
difference between rich and garish.

| Slot | Hue | Light | Dark |
|---|---|---|---|
| 1 | teal | `#00897B` | `#26A899` |
| 2 | amber | `#B45309` | `#CE7C22` |
| 3 | indigo | `#4338CA` | `#7A73E0` |
| 4 | rose | `#BE185D` | `#DE5C88` |
| 5 | olive | `#4D7C0F` | `#7C9E33` |
| 6 | violet | `#7E22CE` | `#A874D8` |

**The order is not decorative — it is what passes.** Rose beside amber measured ΔE 14.4
for normal vision, below the floor of 15, so indigo was moved between them. The first
teal sat under the chroma floor and read as grey until it was saturated. Both sets then
cleared every check in their own mode.

### Colour belongs to the category, not to its rank

The slice colours were first assigned by sorted position, which meant Shopping would
change colour the month it slipped from first to second — and recognising a category by
its colour would have been worthless. The category name now picks the slot, and a clash
inside one chart walks to the next free one so no two slices ever share a colour on
screen.

### Elsewhere

The line chart keeps green against amber, both validated, expense dashed so hue is
never the only cue. Each stat card carries its measure's colour as a rule down its
edge — income green, expense amber, savings rate teal — so the three are told apart
before their labels are read.

## Chart colours are computed, never chosen

Across the three recolours the validator rejected: a green-against-graphite series pair
at ΔE 3.4 under deuteranopia, a rose-beside-amber ordering, and a teal that read as
grey. None of those would have been caught by eye.
