import type { Currency } from './types'

/** Amounts are stored in one base currency (IDR). The currency switch converts
 *  for display only — the underlying figures never change. */
export const BASE_CURRENCY: Currency = 'IDR'

/** Stand-in until the live rate arrives, and if the provider cannot be reached. */
export const FALLBACK_IDR_PER_USD = 16_000

export function toDisplay(baseAmount: number, display: Currency, rate: number): number {
  return display === 'USD' ? baseAmount / rate : baseAmount
}

export function toBase(enteredAmount: number, entryCurrency: Currency, rate: number): number {
  return entryCurrency === 'USD'
    ? Math.round(enteredAmount * rate)
    : Math.round(enteredAmount)
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function timeAgo(iso: string): string {
  const minutes = Math.round((Date.parse(iso) - Date.now()) / 60_000)
  if (minutes > -60) return relative.format(Math.min(minutes, -1), 'minute')
  const hours = Math.round(minutes / 60)
  if (hours > -24) return relative.format(hours, 'hour')
  return relative.format(Math.round(hours / 24), 'day')
}

export function rateNote(rate: number, source: 'live' | 'fallback', fetchedAt: string | null) {
  const amount = `Rp${Math.round(rate).toLocaleString('id-ID')} = US$1`
  if (source === 'live' && fetchedAt) return `${amount} · live rate, updated ${timeAgo(fetchedAt)}`
  return `${amount} · rate provider unavailable, using a stored rate`
}
