# Monthly cards and the spending donut

- Date: 2026-08-11
- Status: approved in conversation, built and verified
- Scope: the dashboard only

## What was added

Three figures for the current calendar month, each measured against the month
before, and one chart answering where the month's money went.

| Card | Shows | Compared with |
|---|---|---|
| Income · *month* | Income recorded this month | Percent change against last month |
| Expense · *month* | Expense recorded this month | Percent change against last month |
| Savings rate · *month* | `(income − expense) ÷ income` | Change in percentage **points** |
| Spending by category · *month* | Donut of expense by category | — |

The calendar month, not a rolling thirty days, because salaries and bills arrive on
that cycle and one month can then be set beside another.

**Savings rate is undefined, not zero, when no income was recorded.** The card shows
`—`. A month with no income has no rate; printing 0% would assert something false.

**A change against nothing is not a percentage.** When last month holds no figure the
card says so in words rather than showing an infinity.

Rises are not good or bad in themselves: the card is told which way is favourable, so
earning more and spending more are coloured differently. Colour is never the only
signal — an arrow and the words "above"/"below" carry it too.

## No server work

`GET /stats/summary` and `GET /stats/by-category` already accepted `from` and `to`.
The month figures are the same endpoints over a narrower window.

## The donut

Part-to-whole at a glance, capped at six slices: the top five categories and one
"Other (*n* categories)". Past six, small slices crowd together and their colours stop
being separable.

### Colour

Six distinguishable categorical hues do not exist inside a single brand hue, and
inventing them would break the palette. But slice order carries real meaning here, so
the colour serves that order instead — a one-hue ramp in monotone steps, strongest for
the largest share:

| Mode | Largest → smallest |
|---|---|
| Light | `#26507C` `#3F72AF` `#4E81BA` `#6990C2` `#7BA1CE` `#8CB0D9` |
| Dark | `#B4CFF3` `#94BAEB` `#74A2E1` `#5E95E6` `#4478B8` `#33639B` |

Each ramp was checked for monotone lightness and for contrast against its own
surface; every step clears 2:1, the floor for an ordinal ramp. Dark mode flips the
anchor — on a dark surface the strongest mark is the lightest one.

Beside the chart, every slice is listed with its name, share, and amount, so identity
never rests on colour and close values can still be compared as numbers. Slices are
separated by a 2 px gap in the surface colour, and hovering one names it.

### Sized by its container, not the window

The card is a narrow column even on a wide screen. The first build put the list beside
the chart on any viewport wider than 640 px, which squeezed the category names to zero
width — they were in the DOM and invisible. The layout now responds to the card's own
width through a container query, so the list drops below the chart whenever the card is
narrow, whatever the window is doing.

## What was removed

The old "Top expenses by category" bar list. It answered the same question over all
time; keeping both would have left two answers on one screen with nothing to say which
was meant. `CategoryBars` went with it rather than staying as unused code.

## Verified

In the running app: the names render at full width in both layouts, the dark ramp
appears only in dark mode, the stat cards stack on a 390 px screen without the page
scrolling sideways, and the donut loads as its own chunk so it costs nothing until
there is spending to draw.
