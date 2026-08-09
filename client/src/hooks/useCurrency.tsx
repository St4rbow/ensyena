import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { FALLBACK_IDR_PER_USD } from '../lib/currency'
import type { Currency } from '../lib/types'

interface RateResponse {
  idrPerUsd: number
  source: 'live' | 'fallback'
  fetchedAt: string
}

interface CurrencyState {
  currency: Currency
  setCurrency: (c: Currency) => void
  /** Live USD→IDR rate, or the stand-in while it loads or if it cannot be had. */
  idrPerUsd: number
  rateSource: 'live' | 'fallback'
  rateFetchedAt: string | null
}

const CurrencyContext = createContext<CurrencyState | null>(null)

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, set] = useState<Currency>(() =>
    localStorage.getItem('ensyena-currency') === 'USD' ? 'USD' : 'IDR',
  )

  const { data: rate } = useQuery({
    queryKey: ['rate'],
    queryFn: () => api.get<RateResponse>('/rate'),
    staleTime: 30 * 60 * 1000,
    refetchInterval: 30 * 60 * 1000,
  })

  const value = useMemo<CurrencyState>(
    () => ({
      currency,
      setCurrency: (c: Currency) => {
        localStorage.setItem('ensyena-currency', c)
        set(c)
      },
      idrPerUsd: rate?.idrPerUsd ?? FALLBACK_IDR_PER_USD,
      rateSource: rate?.source ?? 'fallback',
      rateFetchedAt: rate?.fetchedAt ?? null,
    }),
    [currency, rate],
  )

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
}

export function useCurrency(): CurrencyState {
  const ctx = useContext(CurrencyContext)
  if (!ctx) throw new Error('useCurrency must be used inside CurrencyProvider')
  return ctx
}
