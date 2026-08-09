import { toDisplay } from './currency'
import type { Currency, TxType } from './types'

const idr = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

/** Every amount reaching the UI is a base-currency figure; `display` and `rate`
 *  only decide which currency the reader sees it in. */
export function formatMoney(baseAmount: number, display: Currency, rate: number): string {
  const value = toDisplay(baseAmount, display, rate)
  return display === 'IDR' ? idr.format(value) : usd.format(value)
}

export function formatSigned(
  baseAmount: number,
  display: Currency,
  type: TxType,
  rate: number,
): string {
  return `${type === 'income' ? '+' : '−'}${formatMoney(baseAmount, display, rate)}`
}

/** Signed total. Keeps the same minus glyph the ledger rows use. */
export function formatNet(baseAmount: number, display: Currency, rate: number): string {
  return baseAmount < 0
    ? `−${formatMoney(Math.abs(baseAmount), display, rate)}`
    : formatMoney(baseAmount, display, rate)
}

const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatCompact(baseAmount: number, display: Currency, rate: number): string {
  return compact.format(toDisplay(baseAmount, display, rate))
}

/** Amount for a form field, in the currency the reader is looking at. */
export function toAmountInput(baseAmount: number, display: Currency, rate: number): string {
  const value = toDisplay(baseAmount, display, rate)
  return display === 'USD' ? value.toFixed(2) : String(value)
}

const mediumDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

export function formatDate(iso: string): string {
  return mediumDate.format(new Date(iso))
}

/** "2026-08-05" → "Aug 5" · "2026-W32" stays · "2026-08" → "Aug 2026" */
export function formatPeriod(period: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(period)) {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
      new Date(`${period}T00:00:00`),
    )
  }
  if (/^\d{4}-\d{2}$/.test(period)) {
    return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(
      new Date(`${period}-01T00:00:00`),
    )
  }
  return period
}

export function todayInputValue(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
