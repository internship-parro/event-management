import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../auth/context'
import Field from '../components/Field'

export default function AdminLoginPage() {
  const { isAdmin, login, expired } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const target = location.state?.from || '/admin'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    document.title = 'Admin login | Campus Events'
  }, [])

  if (isAdmin) return <Navigate to={target} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    if (!username.trim() || !password) {
      setError('Enter your username and password.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await login(username.trim(), password)
      navigate(target, { replace: true })
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto my-6 max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <form onSubmit={handleSubmit} noValidate aria-busy={submitting}>
        <h1 className="text-2xl font-bold text-slate-900">Admin login</h1>
        <p className="mt-1 mb-4 text-sm text-slate-500">
          Sign in to manage events and registrations.
        </p>

        {expired && !error && (
          <div
            className="mb-4 rounded-lg border border-red-200 border-l-4 border-l-red-600 bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            Your session has expired. Please log in again.
          </div>
        )}
        {error && (
          <div
            className="mb-4 rounded-lg border border-red-200 border-l-4 border-l-red-600 bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </div>
        )}

        <Field
          id="username"
          label="Username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-65"
        >
          {submitting ? (
            <>
              <span
                className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                aria-hidden="true"
              />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>
    </div>
  )
}