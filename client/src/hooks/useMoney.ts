import { useMemo } from 'react'
import { useCurrency } from './useCurrency'
import { rateNote, toBase } from '../lib/currency'
import {
  formatCompact,
  formatMoney,
  formatNet,
  formatSigned,
  toAmountInput,
} from '../lib/format'
import type { TxType } from '../lib/types'

/** Formatting bound to the reader's currency and the current rate, so callers
 *  pass base-currency numbers and nothing else. */
export function useMoney() {
  const { currency, idrPerUsd, rateSource, rateFetchedAt } = useCurrency()

  return useMemo(
    () => ({
      currency,
      money: (base: number) => formatMoney(base, currency, idrPerUsd),
      net: (base: number) => formatNet(base, currency, idrPerUsd),
      signed: (base: number, type: TxType) => formatSigned(base, currency, type, idrPerUsd),
      compact: (base: number) => formatCompact(base, currency, idrPerUsd),
      toInput: (base: number) => toAmountInput(base, currency, idrPerUsd),
      toBase: (entered: number) => toBase(entered, currency, idrPerUsd),
      note: () => rateNote(idrPerUsd, rateSource, rateFetchedAt),
    }),
    [currency, idrPerUsd, rateSource, rateFetchedAt],
  )
}
