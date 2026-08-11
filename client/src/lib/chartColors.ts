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

   The order is not decorative — it is what passes. Rose beside amber measured
   ΔE 14.4 for normal vision, under the floor of 15, so indigo was moved
   between them; the first teal read as grey below the chroma floor and was
   saturated until it cleared. Both sets then passed every check in their own
   mode. The list beside the chart still names each slice, so identity never
   rests on colour alone. */
const SLICE_RAMP = {
  light: ['#00897B', '#B45309', '#4338CA', '#BE185D', '#4D7C0F', '#7E22CE'],
  dark: ['#26A899', '#CE7C22', '#7A73E0', '#DE5C88', '#7C9E33', '#A874D8'],
} as const

export function useSliceColors(): readonly string[] {
  const { dark } = useTheme()
  return SLICE_RAMP[dark ? 'dark' : 'light']
}
