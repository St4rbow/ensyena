import { useEffect, useMemo, useState } from 'react'
import { useCategories, useCreateTransaction, useUpdateTransaction } from '../hooks/useData'
import { useMoney } from '../hooks/useMoney'
import { ApiError } from '../lib/api'
import { todayInputValue } from '../lib/format'
import type { Transaction, TxType } from '../lib/types'

interface TransactionModalProps {
  /** Mount only while open — that is what resets the form between uses. */
  editing: Transaction | null
  onClose: () => void
}

const inputClass =
  'w-full rounded-md border border-line bg-ground px-3 py-2 text-sm text-ink placeholder:text-soft'
const labelClass = 'mb-1 block text-xs font-medium text-soft'

/** `step` is not merely how far the arrows nudge the value: the browser accepts
 *  only values sitting on the ladder it defines, counted from `min`. Rupiah are
 *  whole units, dollars carry cents. */
const AMOUNT_RULES = {
  IDR: { min: '1', step: '1' },
  USD: { min: '0.01', step: '0.01' },
} as const

export default function TransactionModal({ editing, onClose }: TransactionModalProps) {
  const { currency, toInput, toBase } = useMoney()
  const { data: categories = [] } = useCategories()
  const create = useCreateTransaction()
  const update = useUpdateTransaction()

  const [type, setType] = useState<TxType>(editing?.type ?? 'expense')
  const [amount, setAmount] = useState(() => (editing ? toInput(editing.amount) : ''))
  const [categoryId, setCategoryId] = useState(editing?.categoryId?._id ?? '')
  const [date, setDate] = useState(() => editing?.date.slice(0, 10) ?? todayInputValue())
  const [note, setNote] = useState(editing?.note ?? '')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const typeCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type],
  )

  const amountRules = AMOUNT_RULES[currency]
  const pending = create.isPending || update.isPending

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const entered = Number(amount)
    if (!entered || entered <= 0) {
      setError('Enter an amount greater than zero.')
      return
    }
    if (!categoryId) {
      setError('Pick a category.')
      return
    }

    const body = {
      type,
      amount: toBase(entered),
      categoryId,
      date,
      note: note || undefined,
    }
    const options = {
      onSuccess: onClose,
      onError: (err: Error) =>
        setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.'),
    }

    if (editing) update.mutate({ id: editing._id, patch: body }, options)
    else create.mutate(body, options)
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
        className="w-full max-w-md rounded-lg border border-line bg-card p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="tx-modal-title"
          className="mb-4 border-l-2 border-primary pl-2.5 font-display text-xs font-semibold tracking-[0.18em] uppercase [font-stretch:118%]"
        >
          {editing ? 'Edit transaction' : 'Add transaction'}
        </h2>

        <form onSubmit={submit} className="space-y-4">
          <div
            className="grid grid-cols-2 rounded-md border border-line p-0.5"
            role="group"
            aria-label="Type"
          >
            {(['expense', 'income'] as TxType[]).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={type === option}
                onClick={() => {
                  setType(option)
                  setCategoryId('')
                }}
                className={`rounded px-3 py-1.5 text-sm capitalize transition-colors ${
                  type === option ? 'bg-primary text-primary-ink' : 'text-soft hover:text-ink'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="tx-amount" className={labelClass}>
              Amount in {currency}
            </label>
            <input
              id="tx-amount"
              type="number"
              inputMode="decimal"
              min={amountRules.min}
              step={amountRules.step}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`${inputClass} font-mono`}
              placeholder="0"
            />
          </div>

          <div>
            <label htmlFor="tx-category" className={labelClass}>
              Category
            </label>
            <select
              id="tx-category"
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputClass}
            >
              <option value="" disabled>
                Pick a category
              </option>
              {typeCategories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tx-date" className={labelClass}>
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="tx-note" className={labelClass}>
                Note <span className="font-normal">(optional)</span>
              </label>
              <input
                id="tx-note"
                type="text"
                maxLength={200}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className={inputClass}
                placeholder="Team lunch"
              />
            </div>
          </div>

          {error && <p className="text-sm font-medium text-danger">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-3 py-2 text-sm text-soft transition-colors hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {editing ? 'Save changes' : 'Add transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
