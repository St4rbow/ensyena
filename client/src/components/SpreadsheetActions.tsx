import { lazy, Suspense, useState } from 'react'
import { useExportTransactions, type TxFilters } from '../hooks/useData'
import { DownloadIcon, UploadIcon } from './icons'

const ImportDialog = lazy(() => import('./ImportDialog'))

interface SpreadsheetActionsProps {
  /** Omit to export everything; pass the ledger's filters to match the screen. */
  filters?: Omit<TxFilters, 'page' | 'limit'>
  /** Nothing to download yet. */
  emptyLedger?: boolean
}

const buttonClass =
  'flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-sm text-soft transition-colors enabled:hover:text-ink disabled:opacity-40'

export default function SpreadsheetActions({ filters, emptyLedger }: SpreadsheetActionsProps) {
  const exportSheet = useExportTransactions()
  const [importOpen, setImportOpen] = useState(false)

  const filtered = filters !== undefined && Object.values(filters).some(Boolean)

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => exportSheet.mutate(filters ?? {})}
          disabled={exportSheet.isPending || emptyLedger}
          title={
            filtered
              ? 'Downloads the transactions these filters show'
              : 'Downloads every transaction'
          }
          className={buttonClass}
        >
          <DownloadIcon width={15} height={15} />
          {exportSheet.isPending ? 'Preparing…' : 'Export'}
        </button>
        <button
          type="button"
          onClick={() => setImportOpen(true)}
          className={buttonClass}
        >
          <UploadIcon width={15} height={15} />
          Import
        </button>
      </div>

      {exportSheet.isError && (
        <p className="w-full text-sm font-medium text-danger">
          Could not build the file. Try again in a moment.
        </p>
      )}

      {importOpen ? (
        <Suspense fallback={null}>
          <ImportDialog onClose={() => setImportOpen(false)} />
        </Suspense>
      ) : null}
    </>
  )
}
