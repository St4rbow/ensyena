import { lazy, Suspense } from 'react'
import { useSliceColors } from '../lib/chartColors'
import { useMoney } from '../hooks/useMoney'
import type { CategoryTotal } from '../lib/types'

// Recharts is heavy and only needed once there is spending to draw.
const SpendingDonutImpl = lazy(() => import('./SpendingDonutImpl'))

export interface Slice {
  name: string
  total: number
}

/** One slice per colour in the palette. Beyond that the tail folds into a
 *  single slice, since a ring cannot hold more identities than it has hues.
 *  The list below still names every category that made it up. */
const MAX_SLICES = 8

export function foldToSlices(items: CategoryTotal[]): Slice[] {
  const sorted = [...items].sort((a, b) => b.total - a.total)
  if (sorted.length <= MAX_SLICES) return sorted.map((i) => ({ name: i.name, total: i.total }))

  const head = sorted.slice(0, MAX_SLICES - 1).map((i) => ({ name: i.name, total: i.total }))
  const tail = sorted.slice(MAX_SLICES - 1)
  return [
    ...head,
    { name: `Other (${tail.length} categories)`, total: tail.reduce((sum, i) => sum + i.total, 0) },
  ]
}

export default function SpendingDonut({ items }: { items: CategoryTotal[] }) {
  const { money } = useMoney()
  const colors = useSliceColors()

  const total = items.reduce((sum, item) => sum + item.total, 0)
  if (total === 0) {
    return (
      <p className="grid h-52 place-items-center text-sm text-soft">
        Nothing spent yet this month.
      </p>
    )
  }

  // Largest first, so the ring the reader sees is the validated order.
  const slices = foldToSlices(items).map((slice, index) => ({
    ...slice,
    share: (slice.total / total) * 100,
    color: colors[index] ?? colors[colors.length - 1],
  }))

  return (
    // Sized against this card, not the window: the card is a narrow column even
    // on a wide screen, and a media query would put the list beside the chart
    // with no room left for the names.
    <div className="@container flex flex-col gap-5 @md:flex-row @md:items-center">
      <Suspense fallback={<div className="h-52 w-full animate-pulse rounded bg-tint @md:w-52" />}>
        <SpendingDonutImpl slices={slices} />
      </Suspense>

      {/* Every slice is named and numbered here, so the chart never has to be
          read by colour alone. */}
      <ul className="min-w-0 flex-1 space-y-2">
        {slices.map((slice) => (
          <li key={slice.name} className="flex items-baseline gap-2.5 text-sm">
            <span
              className="mt-1 size-2.5 shrink-0 rounded-sm"
              style={{ background: slice.color }}
              aria-hidden
            />
            <span className="min-w-0 flex-1 truncate">{slice.name}</span>
            <span className="font-mono text-xs tabular-nums text-soft">
              {slice.share.toFixed(0)}%
            </span>
            <span className="font-mono text-xs tabular-nums">{money(slice.total)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
