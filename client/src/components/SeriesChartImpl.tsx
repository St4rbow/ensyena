import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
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
  const { money, net } = useMoney()
  const point = payload?.[0]?.payload
  if (!active || !point) return null

  const rows = [
    { label: 'Income', value: `+${money(point.income)}`, color: colors.income },
    { label: 'Expense', value: `−${money(point.expense)}`, color: colors.expense },
    { label: 'Net balance', value: net(point.net), color: colors.net },
  ]

  return (
    <div className="rounded-md border border-line bg-card px-3 py-2 text-xs shadow-sm">
      <p className="mb-1 font-medium text-ink">{formatPeriod(point.period)}</p>
      {rows.map((row) => (
        <p key={row.label} className="flex items-center gap-1.5 text-soft">
          <span className="h-0.5 w-2.5" style={{ background: row.color }} aria-hidden />
          {row.label}
          <span className="ml-auto pl-3 font-mono text-ink">{row.value}</span>
        </p>
      ))}
    </div>
  )
}

export default function SeriesChartImpl({ points }: { points: SeriesPoint[] }) {
  const colors = useChartColors()
  const { compact } = useMoney()

  return (
    <div
      className="h-64 w-full"
      role="img"
      aria-label="Income, expense and net balance over time"
    >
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
            width={52}
          />
          {/* Net balance goes below zero in a month that spends more than it
              earns, so the baseline has to be visible to read against. */}
          <ReferenceLine y={0} stroke={colors.axis} strokeOpacity={0.5} />
          <Tooltip
            content={<SeriesTooltip />}
            cursor={{ stroke: colors.axis, strokeDasharray: '3 3' }}
          />
          <Legend
            formatter={(value: string) => <span className="text-xs text-soft">{value}</span>}
          />
          {/* Solid, dashed, dotted: the pattern carries the series when green
              and red cannot be told apart. */}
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
          <Line
            type="monotone"
            dataKey="net"
            name="Net balance"
            stroke={colors.net}
            strokeWidth={2}
            strokeDasharray="1 4"
            strokeLinecap="round"
            dot={false}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
