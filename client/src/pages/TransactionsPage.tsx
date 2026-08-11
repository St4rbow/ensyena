import { lazy, Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import SectionCard from '../components/SectionCard'
const TransactionModal = lazy(() => import('../components/TransactionModal'))
const ImportDialog = lazy(() => import('../components/ImportDialog'))
import {
  DownloadIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  UploadIcon,
} from '../components/icons'
import {
  useCategories,
  useDeleteTransaction,
  useExportTransactions,
  useTransactions,
} from '../hooks/useData'
import { useMoney } from '../hooks/useMoney'
import { formatDate } from '../lib/format'
import type { Transaction, TxType } from '../lib/types'

const PAGE_SIZE = 20

const filterInputClass =
  'rounded-md border border-line bg-card px-2.5 py-1.5 text-sm text-ink'

function DeleteButton({ id }: { id: string }) {
  const remove = useDeleteTransaction()
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!confirming) return
    const timer = setTimeout(() => setConfirming(false), 3000)
    return () => clearTimeout(timer)
  }, [confirming])

  if (confirming) {
    return (
      <button
        type="button"
        onClick={() => remove.mutate(id)}
        disabled={remove.isPending}
        className="rounded px-1.5 py-1 text-xs font-medium text-danger hover:bg-tint"
      >
        Delete?
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      aria-label="Delete transaction"
      className="rounded p-1 text-soft transition-colors hover:text-danger"
    >
      <TrashIcon width={15} height={15} />
    </button>
  )
}

export default function TransactionsPage() {
  const { currency, signed } = useMoney()
  const { data: categories = [] } = useCategories()
  const [searchParams, setSearchParams] = useSearchParams()

  const [type, setType] = useState<TxType | ''>('')
  const [categoryId, setCategoryId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const exportSheet = useExportTransactions()

  // Warm the modal chunk once the ledger has painted, so opening it is instant
  // without putting it on the page's critical path.
  useEffect(() => {
    void import('../components/TransactionModal')
  }, [])

  // Topbar "Add transaction" navigates here with ?new=1.
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditing(null)
      setModalOpen(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const activeFilters = {
    type: type || undefined,
    categoryId: categoryId || undefined,
    from: from || undefined,
    to: to || undefined,
  }

  const list = useTransactions({ ...activeFilters, page, limit: PAGE_SIZE })

  const items = list.data?.items ?? []
  const total = list.data?.total ?? 0
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const hasFilters = type !== '' || categoryId !== '' || from !== '' || to !== ''

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }
  const openEdit = (tx: Transaction) => {
    setEditing(tx)
    setModalOpen(true)
  }
  const resetPageAnd = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value)
    setPage(1)
  }

  return (
    <div className="space-y-4">
      {/* Filters — one row, above the data */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Type"
          value={type}
          onChange={(e) => resetPageAnd(setType)(e.target.value as TxType | '')}
          className={filterInputClass}
        >
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select
          aria-label="Category"
          value={categoryId}
          onChange={(e) => resetPageAnd(setCategoryId)(e.target.value)}
          className={filterInputClass}
        >
          <option value="">All categories</option>
          {categories
            .filter((c) => !type || c.type === type)
            .map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
        </select>
        <input
          type="date"
          aria-label="From date"
          value={from}
          onChange={(e) => resetPageAnd(setFrom)(e.target.value)}
          className={filterInputClass}
        />
        <span className="text-xs text-soft">to</span>
        <input
          type="date"
          aria-label="To date"
          value={to}
          onChange={(e) => resetPageAnd(setTo)(e.target.value)}
          className={filterInputClass}
        />
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setType('')
              setCategoryId('')
              setFrom('')
              setTo('')
              setPage(1)
            }}
            className="text-xs font-medium text-primary hover:underline"
          >
            Clear filters
          </button>
        )}

        <div className="ms-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportSheet.mutate(activeFilters)}
            disabled={exportSheet.isPending || total === 0}
            title={
              hasFilters
                ? 'Downloads the transactions these filters show'
                : 'Downloads every transaction'
            }
            className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-sm text-soft transition-colors enabled:hover:text-ink disabled:opacity-40"
          >
            <DownloadIcon width={15} height={15} />
            {exportSheet.isPending ? 'Preparing…' : 'Export'}
          </button>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-sm text-soft transition-colors hover:text-ink"
          >
            <UploadIcon width={15} height={15} />
            Import
          </button>
        </div>
      </div>

      {exportSheet.isError && (
        <p className="text-sm font-medium text-danger">
          Could not build the file. Try again in a moment.
        </p>
      )}

      <SectionCard title={`Ledger · ${currency}`}>
        {list.isPending ? (
          <div className="h-40 animate-pulse rounded bg-tint" />
        ) : items.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-soft">
              {hasFilters
                ? 'Nothing matches these filters.'
                : 'No transactions yet. Add your first one.'}
            </p>
            {!hasFilters && (
              <button
                type="button"
                onClick={openCreate}
                className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90"
              >
                <PlusIcon width={16} height={16} />
                Add transaction
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-soft">
                  <th className="pb-2 pr-4 font-medium">Date</th>
                  <th className="pb-2 pr-4 font-medium">Category</th>
                  <th className="pb-2 pr-4 font-medium">Note</th>
                  <th className="pb-2 pr-4 text-right font-medium">Amount</th>
                  <th className="pb-2 font-medium" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((tx) => (
                  <tr key={tx._id} className="hover:bg-tint/40">
                    <td className="py-2.5 pr-4 whitespace-nowrap text-soft">
                      {formatDate(tx.date)}
                    </td>
                    <td className="py-2.5 pr-4">{tx.categoryId?.name ?? 'Uncategorized'}</td>
                    <td className="max-w-48 truncate py-2.5 pr-4 text-soft">{tx.note}</td>
                    <td
                      className={`py-2.5 pr-4 text-right font-mono tabular-nums whitespace-nowrap ${
                        tx.type === 'income' ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {signed(tx.amount, tx.type)}
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(tx)}
                          aria-label="Edit transaction"
                          className="rounded p-1 text-soft transition-colors hover:text-ink"
                        >
                          <PencilIcon width={15} height={15} />
                        </button>
                        <DeleteButton id={tx._id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {total > PAGE_SIZE && (
          <footer className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-soft">
            <span>
              Page {page} of {lastPage} · {total} transactions
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-md border border-line px-2.5 py-1 transition-colors enabled:hover:text-ink disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= lastPage}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-md border border-line px-2.5 py-1 transition-colors enabled:hover:text-ink disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </footer>
        )}
      </SectionCard>

      {modalOpen ? (
        <Suspense fallback={null}>
          <TransactionModal editing={editing} onClose={() => setModalOpen(false)} />
        </Suspense>
      ) : null}

      {importOpen ? (
        <Suspense fallback={null}>
          <ImportDialog onClose={() => setImportOpen(false)} />
        </Suspense>
      ) : null}
    </div>
  )
}
