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
    axis: '#5c6b69',
    grid: 'rgba(20, 32, 31, 0.08)',
  },
  dark: {
    income: '#33AC84',
    expense: '#BE8535',
    axis: '#93a5a1',
    grid: 'rgba(232, 237, 235, 0.08)',
  },
}

export function useChartColors(): ChartColors {
  const { dark } = useTheme()
  return CHART_COLORS[dark ? 'dark' : 'light']
}

/* Slices of the spending donut, ordered largest first. Everything here is money
   going out, so the ramp takes the amber the expense line already uses, in
   monotone steps with the deepest for the largest share. Six separate hues
   would spend the colour channel on something the sort order already says.
   Every step clears 2:1 against its own surface, and the list beside the chart
   names each slice, so identity never rests on colour. */
const SLICE_RAMP = {
  light: ['#8A5410', '#9C651C', '#AD7629', '#BC883F', '#C99A5C', '#D4AC7E'],
  dark: ['#F2DCBB', '#DFC49E', '#C9A97F', '#B08E63', '#95744A', '#7A5B34'],
} as const

export function useSliceColors(): readonly string[] {
  const { dark } = useTheme()
  return SLICE_RAMP[dark ? 'dark' : 'light']
}
