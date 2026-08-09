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
