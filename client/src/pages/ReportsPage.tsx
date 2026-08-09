import { useState } from 'react'
import SectionCard from '../components/SectionCard'
import { SeriesChart } from '../components/charts'
import { useSeries } from '../hooks/useData'
import { useMoney } from '../hooks/useMoney'
import { BASE_CURRENCY } from '../lib/currency'
import { formatPeriod } from '../lib/format'
import type { Granularity } from '../lib/types'

const RANGE_LABEL: Record<Granularity, string> = {
  daily: 'last 30 days',
  weekly: 'last 12 weeks',
  monthly: 'last 12 months',
}

export default function ReportsPage() {
  const { currency, money, net, note } = useMoney()
  const [granularity, setGranularity] = useState<Granularity>('daily')
  const series = useSeries(granularity)

  const points = series.data?.points ?? []
  const totals = points.reduce(
    (acc, p) => ({ income: acc.income + p.income, expense: acc.expense + p.expense }),
    { income: 0, expense: 0 },
  )

  return (
    <div className="space-y-4">
      <div
        className="inline-flex rounded-md border border-line p-0.5"
        role="group"
        aria-label="Report granularity"
      >
        {(['daily', 'weekly', 'monthly'] as Granularity[]).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={granularity === option}
            onClick={() => setGranularity(option)}
            className={`rounded px-3 py-1.5 text-sm capitalize transition-colors ${
              granularity === option
                ? 'bg-primary text-primary-ink'
                : 'text-soft hover:text-ink'
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <SectionCard title={`${granularity} report · ${RANGE_LABEL[granularity]} · ${currency}`}>
        {series.isPending ? (
          <div className="h-64 animate-pulse rounded bg-tint" />
        ) : (
          <SeriesChart points={points} />
        )}
        {currency !== BASE_CURRENCY && (
          <p className="mt-3 font-mono text-xs text-soft">{note()}</p>
        )}
      </SectionCard>

      {points.length > 0 && (
        <SectionCard title="Figures">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[28rem] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-soft">
                  <th className="pb-2 pr-4 font-medium">Period</th>
                  <th className="pb-2 pr-4 text-right font-medium">Income</th>
                  <th className="pb-2 pr-4 text-right font-medium">Expense</th>
                  <th className="pb-2 text-right font-medium">Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {points.map((p) => (
                  <tr key={p.period}>
                    <td className="py-2 pr-4 whitespace-nowrap text-soft">
                      {formatPeriod(p.period)}
                    </td>
                    <td className="py-2 pr-4 text-right font-mono tabular-nums text-income">
                      +{money(p.income)}
                    </td>
                    <td className="py-2 pr-4 text-right font-mono tabular-nums text-expense">
                      −{money(p.expense)}
                    </td>
                    <td
                      className={`py-2 text-right font-mono tabular-nums ${
                        p.net < 0 ? 'text-expense' : 'text-ink'
                      }`}
                    >
                      {net(p.net)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink/60 font-medium">
                  <td className="py-2.5 pr-4 text-xs tracking-wide text-soft uppercase">
                    Total
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-income">
                    +{money(totals.income)}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-expense">
                    −{money(totals.expense)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {net(totals.income - totals.expense)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  )
}
