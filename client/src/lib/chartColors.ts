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
    income: '#0E7C5E',
    expense: '#2B5C9E',
    axis: '#6b7076',
    grid: 'rgba(23, 25, 28, 0.08)',
  },
  dark: {
    income: '#2FA982',
    expense: '#5E8FD4',
    axis: '#9ba1a8',
    grid: 'rgba(233, 234, 236, 0.08)',
  },
}

export function useChartColors(): ChartColors {
  const { dark } = useTheme()
  return CHART_COLORS[dark ? 'dark' : 'light']
}

/* Slices of the spending donut, ordered largest first. This chart is entirely
   money going out, so it stays neutral — graphite in monotone steps, strongest
   for the largest share. Six distinguishable hues would spend the colour
   channel on something the sort order already says. Every step clears 2:1
   against its own surface, and the list beside the chart names each slice, so
   identity never rests on colour. */
const SLICE_RAMP = {
  light: ['#2B2F34', '#434950', '#5A6169', '#727A83', '#8A929B', '#A2AAB3'],
  dark: ['#E4E6E9', '#C8CCD1', '#ADB2B8', '#91979F', '#767C85', '#5B616B'],
} as const

export function useSliceColors(): readonly string[] {
  const { dark } = useTheme()
  return SLICE_RAMP[dark ? 'dark' : 'light']
}
