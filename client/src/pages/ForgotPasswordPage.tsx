import { useState } from 'react'
import { Link } from 'react-router'
import { useForgotPassword } from '../hooks/useAuth'
import { AuthShell, authInputClass, authLabelClass } from '../components/AuthShell'

export default function ForgotPasswordPage() {
  const request = useForgotPassword()
  const [email, setEmail] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    request.mutate(email)
  }

  // The reply is deliberately the same whether or not the email is registered.
  if (request.isSuccess) {
    return (
      <AuthShell heading="Check your email">
        <p className="text-sm">
          If that email has an account, a reset link is on its way. The link works for 30
          minutes.
        </p>
        <p className="mt-4 text-sm text-soft">
          <Link to="/login" className="font-medium text-primary hover:underline">
            Back to sign in
          </Link>
        </p>
      </AuthShell>
    )
  }

  return (
    <AuthShell heading="Reset your password">
      <p className="mb-4 text-sm text-soft">
        Tell us the email on your account and we will send a link for choosing a new
        password.
      </p>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="email" className={authLabelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authInputClass}
            placeholder="you@example.com"
          />
        </div>

        {request.isError && (
          <p className="text-sm font-medium text-danger">
            Could not send the link. Try again in a moment.
          </p>
        )}

        <button
          type="submit"
          disabled={request.isPending}
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Send reset link
        </button>
      </form>
      <p className="mt-4 text-sm text-soft">
        Remembered it?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
