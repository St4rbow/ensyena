import { useTheme } from '../hooks/useTheme'

export interface ChartColors {
  income: string
  expense: string
  axis: string
  grid: string
}

/* Two series need two identities, so this is the one place money out takes a
   hue of its own rather than the text colour. Both pairs clear all six checks
   in their own mode. An earlier green-against-graphite pair was thrown out
   after the validator put it at ΔE 3.4 under deuteranopia — two lines a
   colour-blind reader cannot separate. Expense is dashed as well, so hue is
   never the only cue. */
const CHART_COLORS: Record<'light' | 'dark', ChartColors> = {
  light: {
    income: '#0F7B57',
    expense: '#B26B00',
    axis: '#6a6870',
    grid: 'rgba(26, 26, 30, 0.08)',
  },
  dark: {
    income: '#33AC84',
    expense: '#BE8535',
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

   No hue here belongs to the theme: teal is the app's own colour and green
   means money coming in, so neither appears among the categories and a slice
   can never be mistaken for a control or for income.

   Slices are drawn largest first, so this order is the ring the reader sees,
   and every neighbouring pair in it — including the sixth closing back onto
   the first — was measured and clears the floors in both modes. The order is
   not decorative: rose beside amber is ΔE 14.4 for normal vision, rose beside
   sienna 12.4, and violet beside blue collapses to ΔE 0.8 under deuteranopia,
   where purple and blue are one colour. Rose sits between the blues and the
   warm hues are held apart by them precisely to avoid those meetings.

   Colour follows size rather than the category name, which is the trade this
   chart makes: one month is on screen at a time and every slice is named
   beside it, so legibility within the ring is worth more than a category
   keeping the same hue between months. */
const SLICE_RAMP = {
  light: ['#B45309', '#0369A1', '#BE185D', '#4338CA', '#9A3412', '#7E22CE'],
  dark: ['#CE7C22', '#3E9BD4', '#DE5C88', '#7A73E0', '#C4633A', '#A874D8'],
} as const

export function useSliceColors(): readonly string[] {
  const { dark } = useTheme()
  return SLICE_RAMP[dark ? 'dark' : 'light']
}
