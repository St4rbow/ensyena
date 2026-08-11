import { useTheme } from '../hooks/useTheme'

/* Chart-only series colors, derived from the brand blues and validated for
   lightness band, chroma floor, CVD separation, and contrast against each
   mode's surface. Expense is also dashed, so hue is never the only cue. */
export interface ChartColors {
  income: string
  expense: string
  axis: string
  grid: string
}

const CHART_COLORS: Record<'light' | 'dark', ChartColors> = {
  light: {
    income: '#5B8FCC',
    expense: '#2B5C9E',
    axis: '#5d7290',
    grid: 'rgba(17, 45, 78, 0.08)',
  },
  dark: {
    income: '#5E95E6',
    expense: '#3565B8',
    axis: '#9fb4ce',
    grid: 'rgba(219, 226, 239, 0.08)',
  },
}

export function useChartColors(): ChartColors {
  const { dark } = useTheme()
  return CHART_COLORS[dark ? 'dark' : 'light']
}

/* Slices of the spending donut, ordered largest first. Six distinguishable
   categorical hues do not exist inside one brand hue, but the size order is
   real information, so the colour serves that order instead: a single hue in
   monotone steps, strongest for the largest share. Every step clears 2:1
   against its own surface, and the list beside the chart names each slice, so
   identity never rests on colour. */
const SLICE_RAMP = {
  light: ['#26507C', '#3F72AF', '#4E81BA', '#6990C2', '#7BA1CE', '#8CB0D9'],
  dark: ['#B4CFF3', '#94BAEB', '#74A2E1', '#5E95E6', '#4478B8', '#33639B'],
} as const

export function useSliceColors(): readonly string[] {
  const { dark } = useTheme()
  return SLICE_RAMP[dark ? 'dark' : 'light']
}
