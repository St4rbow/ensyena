# The instrument palette

- Date: 2026-08-11
- Status: approved in conversation, built and verified
- Supersedes the four-colour brand palette in `2026-08-09-ensyena-app-design.md`

## The idea

The app used to be blue everywhere — navy rail, blue accents, blue figures. That
reads as a product brochure. Professional instruments hold their colour back: the
chrome is neutral, and colour appears only where it carries meaning.

One rule governs everything:

| Colour | Means |
|---|---|
| Green | Money coming in — the exception worth noticing |
| Navy | Something you can act on |
| Red | A mistake, or an action that cannot be undone |
| Neutral | Everything else, **including money going out** |

Money out wears the text colour because it is what a ledger is mostly made of.
Spending a hue on the ordinary case leaves nothing to mark the exception.

A side effect worth naming: the logo is the only saturated object left on the sign-in
screen, so it carries the brand rather than competing with a blue interface.

## Tokens

| Token | Light | Dark |
|---|---|---|
| bg | `#F5F5F4` | `#0E1013` |
| surface | `#FFFFFF` | `#16191D` |
| tint | `#E9E9E7` | `#21262B` |
| text | `#17191C` | `#E9EAEC` |
| muted | `#6B7076` | `#9BA1A8` |
| primary | `#1F3A5F` | `#7FA6D8` |
| income | `#0E7C5E` | `#2FA982` |
| expense | text colour | text colour |
| danger | `#B3261E` | `#F2B8B5` |
| sidebar | `#1A1D21` | `#0A0C0E` |
| scrim | ink at 55% | black at 70% |

Every text pairing was measured rather than judged. The worst case is muted text on
the page at 4.58:1, above the 4.5:1 floor; the rest run from 5:1 to 17.6:1.

## Charts

**The line chart is the one place money out takes a hue of its own** — two series need
two identities, and a neutral cannot be one of them.

| Mode | Income | Expense |
|---|---|---|
| Light | `#0E7C5E` | `#2B5C9E` |
| Dark | `#2FA982` | `#5E8FD4` |

Both pairs clear all six checks in their own mode. The first attempt paired green
against graphite to hold the palette rule; the validator measured it at **ΔE 3.4 under
deuteranopia**, which is two lines a colour-blind reader cannot separate, and it was
thrown out. Expense stays dashed, so hue is never the only cue.

**The donut is entirely money going out, so it stays neutral** — graphite in monotone
steps, strongest for the largest share, every step clearing 2:1 against its own
surface.

| Mode | Largest → smallest |
|---|---|
| Light | `#2B2F34` `#434950` `#5A6169` `#727A83` `#8A929B` `#A2AAB3` |
| Dark | `#E4E6E9` `#C8CCD1` `#ADB2B8` `#91979F` `#767C85` `#5B616B` |

## Two things the recolour broke, and the fixes

**Modal scrims vanished.** Three dialogs dimmed the page with `bg-navy/50`, a utility
that stopped existing when the brand colours were removed. They now use a `--scrim`
token: ink at 55% in light, black at 70% in dark.

**The dark rail merged into the page.** Sidebar `#0A0C0E` against page `#0E1013` is a
boundary of about 1.15:1 — invisible. The rail now carries a hairline border, which
costs nothing in light mode where the edge was already obvious.
