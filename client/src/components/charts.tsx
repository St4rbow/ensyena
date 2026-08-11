import { lazy, Suspense } from 'react'
import type { SeriesPoint } from '../lib/types'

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
