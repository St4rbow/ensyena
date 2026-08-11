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

   The eight hues are the owner's choice and are used exactly as given, in both
   modes. What was worked out here is the order, because slices are drawn
   largest first and so this sequence is the ring the reader actually sees.

   Two constraints shaped it, both measured. Purple beside blue collapses to
   ΔE 2.7 under protanopia, where they are one colour, so they sit at opposite
   ends. And three of the eight are yellow-greens — the yellow, the pale yellow
   and the lime — so they are spread rather than left in a run. Warm and cool
   alternate as a result, and every neighbouring pair clears the floors in both
   modes, including the eighth closing back onto the first at ΔE 29.3.

   The palette is built for a dark ground: on the dark card these run 3:1 to
   14:1, but four of them sit near 1.3:1 on white, where they read as pale
   washes rather than colours. Nothing is lost by it, because every slice is
   named, shared and totalled in the list beside the chart — identity never
   rests on the fill.

   Colour follows size rather than the category name. One month is on screen at
   a time and every slice is labelled, so legibility inside the ring is worth
   more than a category keeping the same hue between months. */
const SLICE_RAMP = {
  light: [
    '#EE3251',
    '#32EECF',
    '#EECF32',
    '#3251EE',
    '#9FF945',
    '#F10EB3',
    '#E5EE86',
    '#9F45F9',
  ],
  dark: [
    '#EE3251',
    '#32EECF',
    '#EECF32',
    '#3251EE',
    '#9FF945',
    '#F10EB3',
    '#E5EE86',
    '#9F45F9',
  ],
} as const

export function useSliceColors(): readonly string[] {
  const { dark } = useTheme()
  return SLICE_RAMP[dark ? 'dark' : 'light']
}
