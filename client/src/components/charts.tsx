import { lazy, Suspense } from 'react'
import { useChartColors } from '../lib/chartColors'
import { useMoney } from '../hooks/useMoney'
import type { CategoryTotal, SeriesPoint, TxType } from '../lib/types'

// Recharts is heavy and only needed once a chart has data to draw.
const SeriesChartImpl = lazy(() => import('./SeriesChartImpl'))

export function SeriesChart({ points }: { points: SeriesPoint[] }) {
  if (points.length === 0) {
    return (
      <p className="grid h-56 place-items-center text-sm text-soft">
        Nothing recorded in this period yet.
      </p>
    )
  }

  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded bg-tint" />}>
      <SeriesChartImpl points={points} />
    </Suspense>
  )
}

export function CategoryBars({ items, type }: { items: CategoryTotal[]; type: TxType }) {
  const colors = useChartColors()
  const { money } = useMoney()

  if (items.length === 0) {
    return (
      <p className="grid h-32 place-items-center text-sm text-soft">
        No {type} recorded yet.
      </p>
    )
  }

  const max = Math.max(...items.map((i) => i.total))

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.categoryId}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{item.name}</span>
            <span className="font-mono text-xs text-ink">{money(item.total)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-tint">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(2, (item.total / max) * 100)}%`,
                background: colors[type],
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
