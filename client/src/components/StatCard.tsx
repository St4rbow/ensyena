import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  /** The figure itself, already formatted. */
  value: ReactNode
  /** Movement against the month before, in percent or percentage points. */
  change: number | null
  /** What a rise means here: spending more is not the same as earning more. */
  riseIsGood: boolean
  changeUnit?: 'percent' | 'points'
  comparedWith: string
  /** The measure's own colour, carried as a rule down the card's edge so the
   *  three cards are told apart before their labels are read. */
  accent: string
  pending?: boolean
  className?: string
}

const changeFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

export default function StatCard({
  label,
  value,
  change,
  riseIsGood,
  changeUnit = 'percent',
  comparedWith,
  accent,
  pending,
  className,
}: StatCardProps) {
  const rose = change !== null && change > 0
  const flat = change !== null && Math.round(change * 10) === 0

  // Colour is never the only signal: the arrow and the wording say it too.
  const tone = flat ? 'text-soft' : rose === riseIsGood ? 'text-income' : 'text-expense'

  return (
    <section
      className={`rounded-lg border border-line border-l-3 bg-card p-5 ${className ?? ''}`}
      style={{ borderLeftColor: accent }}
    >
      <p className="font-display text-[0.7rem] font-semibold tracking-[0.18em] uppercase [font-stretch:118%] text-soft">
        {label}
      </p>

      {pending ? (
        <div className="mt-3 h-8 w-32 animate-pulse rounded bg-tint" />
      ) : (
        <p className="mt-2 font-mono text-2xl tracking-tight tabular-nums">{value}</p>
      )}

      <p className="mt-2 text-xs text-soft">
        {change === null ? (
          <>Nothing recorded in {comparedWith}</>
        ) : flat ? (
          <>Level with {comparedWith}</>
        ) : (
          <>
            <span className={`font-medium ${tone}`}>
              {rose ? '↑' : '↓'} {changeFormatter.format(Math.abs(change))}
              {changeUnit === 'percent' ? '%' : ' pts'}
            </span>{' '}
            {rose ? 'above' : 'below'} {comparedWith}
          </>
        )}
      </p>
    </section>
  )
}
