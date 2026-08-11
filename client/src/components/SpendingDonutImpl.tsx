import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useSliceColors } from '../lib/chartColors'
import { useMoney } from '../hooks/useMoney'
import type { Slice } from './SpendingDonut'

interface TooltipPayload {
  payload?: Slice & { share: number }
}

function SliceTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  const { money } = useMoney()
  const slice = payload?.[0]?.payload
  if (!active || !slice) return null

  return (
    <div className="rounded-md border border-line bg-card px-3 py-2 text-xs shadow-sm">
      <p className="font-medium text-ink">{slice.name}</p>
      <p className="mt-0.5 font-mono text-ink">{money(slice.total)}</p>
      <p className="text-soft">{slice.share.toFixed(1)}% of this month</p>
    </div>
  )
}

export default function SpendingDonutImpl({ slices }: { slices: (Slice & { share: number })[] }) {
  const colors = useSliceColors()

  return (
    <div className="h-52 w-full @md:w-52 @md:shrink-0" role="img" aria-label="Spending by category">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={slices}
            dataKey="total"
            nameKey="name"
            innerRadius="58%"
            outerRadius="88%"
            startAngle={90}
            endAngle={-270}
            /* A 2px gap in the surface colour keeps neighbouring slices apart. */
            paddingAngle={1.5}
            stroke="var(--surface)"
            strokeWidth={2}
            isAnimationActive={false}
          >
            {slices.map((slice, index) => (
              <Cell key={slice.name} fill={colors[index] ?? colors[colors.length - 1]} />
            ))}
          </Pie>
          <Tooltip content={<SliceTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
