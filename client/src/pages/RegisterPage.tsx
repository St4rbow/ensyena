import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useMe, useRegister } from '../hooks/useAuth'
import { ApiError } from '../lib/api'
import { AuthShell, authInputClass, authLabelClass } from '../components/AuthShell'

export default function RegisterPage() {
  const { data: me } = useMe()
  const register = useRegister()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (me) return <Navigate to="/" replace />

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password.length < 8) {
      setError('Password needs at least 8 characters.')
      return
    }
    register.mutate(
      { name, email, password },
      {
        onSuccess: () => navigate('/', { replace: true }),
        onError: (err) =>
          setError(
            err instanceof ApiError ? err.message : 'Could not create the account. Try again.',
          ),
      },
    )
  }

  return (
    <AuthShell heading="Create your account">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="name" className={authLabelClass}>
            Name
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            required
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={authInputClass}
            placeholder="Alex"
          />
        </div>
        <div>
          <label htmlFor="email" className={authLabelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authInputClass}
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="password" className={authLabelClass}>
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authInputClass}
            placeholder="At least 8 characters"
          />
        </div>

        {error && <p className="text-sm font-medium text-danger">{error}</p>}

        <button
          type="submit"
          disabled={register.isPending}
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-ink transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Create account
        </button>
      </form>
      <p className="mt-4 text-sm text-soft">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
