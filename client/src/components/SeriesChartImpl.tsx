import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useChartColors } from '../lib/chartColors'
import { useMoney } from '../hooks/useMoney'
import { formatPeriod } from '../lib/format'
import type { SeriesPoint } from '../lib/types'

interface TooltipPayload {
  payload?: SeriesPoint
}

function SeriesTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  const colors = useChartColors()
  const { money } = useMoney()
  const point = payload?.[0]?.payload
  if (!active || !point) return null

  return (
    <div className="rounded-md border border-line bg-card px-3 py-2 text-xs shadow-sm">
      <p className="mb-1 font-medium text-ink">{formatPeriod(point.period)}</p>
      <p className="flex items-center gap-1.5 text-soft">
        <span className="h-0.5 w-2.5" style={{ background: colors.income }} aria-hidden />
        Income
        <span className="ml-auto pl-3 font-mono text-ink">+{money(point.income)}</span>
      </p>
      <p className="flex items-center gap-1.5 text-soft">
        <span className="h-0.5 w-2.5" style={{ background: colors.expense }} aria-hidden />
        Expense
        <span className="ml-auto pl-3 font-mono text-ink">−{money(point.expense)}</span>
      </p>
    </div>
  )
}

export default function SeriesChartImpl({ points }: { points: SeriesPoint[] }) {
  const colors = useChartColors()
  const { compact } = useMoney()

  return (
    <div className="h-64 w-full" role="img" aria-label="Income and expense over time">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={colors.grid} vertical={false} />
          <XAxis
            dataKey="period"
            tickFormatter={formatPeriod}
            tick={{ fill: colors.axis, fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: colors.grid }}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={(value: number) => compact(value)}
            tick={{ fill: colors.axis, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={44}
          />
          <Tooltip
            content={<SeriesTooltip />}
            cursor={{ stroke: colors.axis, strokeDasharray: '3 3' }}
          />
          <Legend
            formatter={(value: string) => <span className="text-xs text-soft">{value}</span>}
          />
          <Line
            type="monotone"
            dataKey="income"
            name="Income"
            stroke={colors.income}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
          {/* Dashed so the two series stay separable without relying on hue alone */}
          <Line
            type="monotone"
            dataKey="expense"
            name="Expense"
            stroke={colors.expense}
            strokeWidth={2}
            strokeDasharray="5 3"
            dot={false}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
