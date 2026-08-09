import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useResetPassword } from '../hooks/useAuth'
import { ApiError } from '../lib/api'
import { AuthShell, authInputClass, authLabelClass } from '../components/AuthShell'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const reset = useResetPassword()

  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (!token) {
    return (
      <AuthShell heading="Link incomplete">
        <p className="text-sm">
          This address is missing its reset token. Open the link from your email exactly as
          it was sent, or ask for a new one.
        </p>
        <p className="mt-4 text-sm text-soft">
          <Link to="/forgot-password" className="font-medium text-primary hover:underline">
            Send a new link
          </Link>
        </p>
      </AuthShell>
    )
  }

  if (reset.isSuccess) {
    return (
      <AuthShell heading="Password changed">
        <p className="text-sm">
          Your new password is in place, and every device that was signed in has been signed
          out.
        </p>
        <Link
          to="/login"
          className="mt-5 block w-full rounded-md bg-primary px-4 py-2 text-center text-sm font-medium text-primary-ink transition-opacity hover:opacity-90"
        >
          Sign in
        </Link>
      </AuthShell>
    )
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password.length < 8) {
      setError('Use at least 8 characters.')
      return
    }
    if (password !== confirmation) {
      setError('Both fields need the same password.')
      return
    }
    reset.mutate(
      { token, password },
      {
        onError: (err) =>
          setError(
            err instanceof ApiError ? err.message : 'Could not set the password. Try again.',
          ),
      },
    )
  }

  return (
    <AuthShell heading="Choose a new password">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="new-password" className={authLabelClass}>
            New password
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            required
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authInputClass}
            placeholder="At least 8 characters"
          />
        </div>
        <div>
          <label htmlFor="confirm-password" className={authLabelClass}>
            Repeat it
          </label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            required
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            className={authInputClass}
            placeholder="••••••••"
          />
        </div>

        {error && <p className="text-sm font-medium text-danger">{error}</p>}

        <button
          type="submit"
          disabled={reset.isPending}
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Set new password
        </button>
      </form>
      <p className="mt-4 text-sm text-soft">
        Link expired?{' '}
        <Link to="/forgot-password" className="font-medium text-primary hover:underline">
          Ask for a new one
        </Link>
      </p>
    </AuthShell>
  )
}
