/** The calendar month, because salaries and bills arrive on that cycle. */
export interface Period {
  from: string
  to: string
  label: string
}

const iso = (date: Date) => date.toISOString().slice(0, 10)

const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' })

function monthBounds(offsetFromThisMonth: number): Period {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() + offsetFromThisMonth, 1)
  const end = new Date(now.getFullYear(), now.getMonth() + offsetFromThisMonth + 1, 0)
  return { from: iso(start), to: iso(end), label: monthName.format(start) }
}

export const thisMonth = (): Period => monthBounds(0)
export const lastMonth = (): Period => monthBounds(-1)

/** Change between two figures, or null when there is no earlier figure to
 *  measure against — an increase "from nothing" is not a percentage. */
export function percentChange(now: number, before: number): number | null {
  if (before === 0) return null
  return ((now - before) / before) * 100
}

/** Share of income kept. Undefined when nothing came in, rather than zero. */
export function savingsRate(income: number, expense: number): number | null {
  if (income === 0) return null
  return ((income - expense) / income) * 100
}
