import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAccountSummary, useDeleteAccount } from '../hooks/useAccount'
import { ApiError } from '../lib/api'

const count = (n: number | undefined, one: string, many: string) =>
  n === undefined ? `— ${many}` : `${n} ${n === 1 ? one : many}`

/** Deleting is permanent, so this asks for the password and names what goes. */
export default function DeleteAccountModal({ onClose }: { onClose: () => void }) {
  const { data: summary } = useAccountSummary()
  const remove = useDeleteAccount()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    remove.mutate(password, {
      onSuccess: () => navigate('/login', { replace: true }),
      onError: (err) =>
        setError(
          err instanceof ApiError ? err.message : 'Could not delete the account. Try again.',
        ),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        className="w-full max-w-md rounded-lg border border-danger bg-card p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="delete-account-title"
          className="mb-4 border-l-2 border-danger pl-2.5 font-display text-xs font-semibold tracking-[0.18em] uppercase [font-stretch:118%] text-danger"
        >
          Delete your account
        </h2>

        <p className="text-sm">
          This erases your account and everything in it:{' '}
          <span className="font-medium">
            {count(summary?.transactions, 'transaction', 'transactions')}
          </span>{' '}
          and{' '}
          <span className="font-medium">
            {count(summary?.categories, 'category', 'categories')}
          </span>
          .
          It cannot be undone, and Ensyena keeps no copy.
        </p>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="delete-password" className="mb-1 block text-xs font-medium text-soft">
              Enter your password to confirm
            </label>
            <input
              id="delete-password"
              type="password"
              autoComplete="current-password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-line bg-ground px-3 py-2 text-sm text-ink placeholder:text-soft"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-sm font-medium text-danger">{error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-3 py-2 text-sm text-soft transition-colors hover:text-ink"
            >
              Keep my account
            </button>
            <button
              type="submit"
              disabled={remove.isPending}
              className="rounded-md border border-danger px-4 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger hover:text-card disabled:opacity-50"
            >
              {remove.isPending ? 'Deleting…' : 'Delete account permanently'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
