import { useState } from 'react'
import { useChangePassword } from '../hooks/useAuth'
import { ApiError } from '../lib/api'

const inputClass =
  'w-full rounded-md border border-line bg-ground px-3 py-2 text-sm text-ink placeholder:text-soft'
const labelClass = 'mb-1 block text-xs font-medium text-soft'

export default function ChangePassword() {
  const change = useChangePassword()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setDone(false)

    if (next.length < 8) {
      setError('Use at least 8 characters.')
      return
    }
    if (next !== confirmation) {
      setError('Both new-password fields need to match.')
      return
    }

    change.mutate(
      { currentPassword: current, newPassword: next },
      {
        onSuccess: () => {
          setDone(true)
          setCurrent('')
          setNext('')
          setConfirmation('')
        },
        onError: (err) =>
          setError(
            err instanceof ApiError ? err.message : 'Could not change the password. Try again.',
          ),
      },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-soft">
        Changing your password keeps you signed in here and signs out every other device.
      </p>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="current-password" className={labelClass}>
            Current password
          </label>
          <input
            id="current-password"
            type="password"
            autoComplete="current-password"
            required
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            className={inputClass}
            placeholder="••••••••"
          />
        </div>
        <div>
          <label htmlFor="next-password" className={labelClass}>
            New password
          </label>
          <input
            id="next-password"
            type="password"
            autoComplete="new-password"
            required
            value={next}
            onChange={(e) => setNext(e.target.value)}
            className={inputClass}
            placeholder="At least 8 characters"
          />
        </div>
        <div>
          <label htmlFor="repeat-password" className={labelClass}>
            Repeat new password
          </label>
          <input
            id="repeat-password"
            type="password"
            autoComplete="new-password"
            required
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            className={inputClass}
            placeholder="••••••••"
          />
        </div>
      </div>

      {error && <p className="text-sm font-medium text-danger">{error}</p>}

      <div className="flex items-center justify-end gap-3">
        {done && !change.isPending && (
          <span className="text-sm text-income">Password changed</span>
        )}
        <button
          type="submit"
          disabled={change.isPending}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Change password
        </button>
      </div>
    </form>
  )
}
