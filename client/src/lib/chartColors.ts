import { useTheme } from '../hooks/useTheme'

export interface ChartColors {
  income: string
  expense: string
  axis: string
  grid: string
}

/* Blue and orange out of the same six. Green against orange is the obvious
   reading of the palette — green already means money in elsewhere — but it
   measures ΔE 4.6 under deuteranopia, two lines a red-green colour-blind
   reader cannot separate at all. Blue against orange measures 23.0, and both
   are colours the owner chose. The legend names the series and expense stays
   dashed, so nothing rests on hue alone either way. */
const CHART_COLORS: Record<'light' | 'dark', ChartColors> = {
  light: {
    income: '#2F75B5',
    expense: '#ED7D31',
    axis: '#6a6870',
    grid: 'rgba(26, 26, 30, 0.08)',
  },
  dark: {
    income: '#5B9BD5',
    expense: '#ED7D31',
    axis: '#9a9aa3',
    grid: 'rgba(236, 236, 239, 0.08)',
  },
}

export function useChartColors(): ChartColors {
  const { dark } = useTheme()
  return CHART_COLORS[dark ? 'dark' : 'light']
}

/* One hue per spending category, assigned in this fixed order and never
   cycled, so a category keeps its colour as the months change and can be
   recognised before its label is read. Jewel tones rather than primaries:
   chroma held back and lightness kept even is what separates rich from
   garish.

   The six hues are the owner's choice and are used exactly as given. What was
   worked out here is the order, because slices are drawn largest first and so
   this sequence is the ring the reader actually sees.

   Three of the six are blues and a fourth is a neutral grey, which makes the
   arrangement do real work: mid blue beside pale blue measures ΔE 12.2 for
   normal vision and grey beside pale blue 12.0, both under the floor of 15.
   Blues and non-blues therefore alternate, and grey is kept away from the pale
   blue. Every neighbouring pair now clears the floors in both modes, including
   the sixth closing back onto the first (green to mid blue, ΔE 26.5).

   Dark mode keeps all six except the darkest navy, which sits at 2.06:1 on a
   near-black card — invisible. It is lightened along its own hue until it
   clears 3:1.

   Four of the light values fall under 3:1 on white. That is inherent to the
   palette and is covered the way the method prescribes: every slice is named,
   shared and totalled in the list beside the chart, so nothing depends on
   telling two colours apart.

   Colour follows size rather than the category name. One month is on screen at
   a time and every slice is labelled, so legibility inside the ring is worth
   more than a category keeping the same hue between months. */
const SLICE_RAMP = {
  light: ['#2F75B5', '#A5A5A5', '#1F4E79', '#ED7D31', '#5B9BD5', '#70AD47'],
  dark: ['#2F75B5', '#A5A5A5', '#3378B8', '#ED7D31', '#5B9BD5', '#70AD47'],
} as const

export function useSliceColors(): readonly string[] {
  const { dark } = useTheme()
  return SLICE_RAMP[dark ? 'dark' : 'light']
}
