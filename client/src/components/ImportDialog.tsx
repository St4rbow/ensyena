import { useEffect, useRef, useState } from 'react'
import { useImportTransactions, type RowProblem } from '../hooks/useData'
import { ApiError } from '../lib/api'

interface ImportDialogProps {
  onClose: () => void
}

function problemsFrom(error: unknown): RowProblem[] {
  if (!(error instanceof ApiError)) return []
  const payload = error.payload as { problems?: RowProblem[] } | null
  return payload?.problems ?? []
}

export default function ImportDialog({ onClose }: ImportDialogProps) {
  const load = useImportTransactions()
  const fileInput = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const problems = problemsFrom(load.error)
  const message = load.error instanceof Error ? load.error.message : null

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (file) load.mutate(file)
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-title"
        className="w-full max-w-lg rounded-lg border border-line bg-card p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="import-title"
          className="mb-4 border-l-2 border-primary pl-2.5 font-display text-xs font-semibold tracking-[0.18em] uppercase [font-stretch:118%]"
        >
          Import transactions
        </h2>

        {load.isSuccess ? (
          <>
            <p className="text-sm">
              Added{' '}
              <span className="font-medium">
                {load.data.imported} transaction{load.data.imported === 1 ? '' : 's'}
              </span>
              .
              {load.data.categoriesCreated.length > 0 && (
                <> New categories: {load.data.categoriesCreated.join(', ')}.</>
              )}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90"
              >
                Done
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <p className="text-sm text-soft">
              Pick an <span className="font-mono">.xlsx</span> file with the columns Date,
              Type, Category, Note, and Amount (IDR) — the shape Export produces. Every row
              is checked before anything is saved.
            </p>

            <input
              ref={fileInput}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              required
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-md border border-line bg-ground px-3 py-2 text-sm text-ink file:mr-3 file:rounded file:border-0 file:bg-tint file:px-3 file:py-1 file:text-sm file:text-ink"
            />

            {message && !problems.length && (
              <p className="text-sm font-medium text-danger">{message}</p>
            )}

            {problems.length > 0 && (
              <div className="rounded-md border border-danger/40 p-3">
                <p className="mb-2 text-sm font-medium text-danger">
                  Nothing was saved. Fix these rows and try again:
                </p>
                <ul className="max-h-48 space-y-1 overflow-y-auto text-sm">
                  {problems.map((problem, index) => (
                    <li key={`${problem.row}-${index}`} className="flex gap-2">
                      <span className="shrink-0 font-mono text-xs text-soft">
                        {problem.row > 0 ? `Row ${problem.row}` : 'File'}
                      </span>
                      <span>{problem.problem}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md px-3 py-2 text-sm text-soft transition-colors hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!file || load.isPending}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {load.isPending ? 'Checking…' : 'Import'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
