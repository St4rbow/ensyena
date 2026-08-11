import { Link } from 'react-router'
import SectionCard from '../components/SectionCard'
import SpreadsheetActions from '../components/SpreadsheetActions'
import { CategoryBars, SeriesChart } from '../components/charts'
import { useByCategory, useSeries, useSummary, useTransactions } from '../hooks/useData'
import { useMoney } from '../hooks/useMoney'
import { BASE_CURRENCY } from '../lib/currency'
import { formatDate } from '../lib/format'

function Pulse({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-tint ${className ?? ''}`} />
}

export default function DashboardPage() {
  const { currency, money, net, signed, note } = useMoney()
  const summary = useSummary()
  const series = useSeries('daily')
  const byCategory = useByCategory('expense')
  const recent = useTransactions({ page: 1, limit: 5 })

  return (
    <div className="space-y-6">
      {/* Balance blueprint — the one place the grid texture appears */}
      <section className="relative overflow-hidden rounded-lg border border-line bg-card">
        <div className="blueprint-grid absolute inset-0" aria-hidden />
        <div className="relative p-6 md:p-8">
          <p className="font-display text-[0.7rem] font-semibold tracking-[0.18em] uppercase [font-stretch:118%] text-soft">
            Net balance · all time · {currency}
          </p>
          {summary.isPending ? (
            <Pulse className="mt-3 h-12 w-64" />
          ) : (
            <p className="mt-2 font-mono text-4xl tracking-tight tabular-nums md:text-5xl">
              {net(summary.data?.net ?? 0)}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm">
            <span className="text-income">↑ income +{money(summary.data?.income ?? 0)}</span>
            <span className="text-expense">
              ↓ expense −{money(summary.data?.expense ?? 0)}
            </span>
            <span className="text-soft">
              {summary.data?.transactions ?? 0} transactions recorded
            </span>
          </div>
          {currency !== BASE_CURRENCY && (
            <p className="mt-3 font-mono text-xs text-soft">{note()}</p>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <SectionCard title="Cash flow · last 30 days" className="lg:col-span-3">
          {series.isPending ? (
            <Pulse className="h-64" />
          ) : (
            <SeriesChart points={series.data?.points ?? []} />
          )}
        </SectionCard>

        <SectionCard title="Top expenses by category" className="lg:col-span-2">
          {byCategory.isPending ? (
            <Pulse className="h-40" />
          ) : (
            <CategoryBars items={byCategory.data ?? []} type="expense" />
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Recent activity"
        action={
          <div className="flex flex-wrap items-center justify-end gap-3">
            {/* No filters here, so this exports the whole ledger. */}
            <SpreadsheetActions emptyLedger={(summary.data?.transactions ?? 0) === 0} />
            <Link to="/transactions" className="text-xs font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
        }
      >
        {recent.isPending ? (
          <Pulse className="h-24" />
        ) : (recent.data?.items.length ?? 0) === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-soft">No transactions yet. Add your first one.</p>
            <Link
              to="/transactions?new=1"
              className="mt-3 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90"
            >
              Add transaction
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {recent.data?.items.map((tx) => (
              <li key={tx._id} className="flex items-baseline justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm">
                    {tx.categoryId?.name ?? 'Uncategorized'}
                    {tx.note ? <span className="text-soft"> · {tx.note}</span> : null}
                  </p>
                  <p className="text-xs text-soft">{formatDate(tx.date)}</p>
                </div>
                <span
                  className={`font-mono text-sm tabular-nums ${
                    tx.type === 'income' ? 'text-income' : 'text-expense'
                  }`}
                >
                  {signed(tx.amount, tx.type)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}
