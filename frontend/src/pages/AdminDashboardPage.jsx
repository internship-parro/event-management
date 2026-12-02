import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { api } from '../api/client'
import { ErrorBox, Loading } from '../components/Feedback'

const ACCENT_BORDERS = ['border-l-indigo-600', 'border-l-violet-600', 'border-l-emerald-600']

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    document.title = 'Dashboard | Campus Events'
  }, [])

  useEffect(() => {
    let ignore = false
    api('/api/admin/stats', { auth: true })
      .then((data) => {
        if (!ignore) setStats(data)
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [attempt])

  function retry() {
    setError('')
    setLoading(true)
    setAttempt((n) => n + 1)
  }

  if (loading) return <Loading text="Loading dashboard..." />
  if (error) return <ErrorBox message={error} onRetry={retry} />

  const cards = [
    { label: 'Total events', value: stats.total_events },
    { label: 'Total registrations', value: stats.total_registrations },
    { label: 'Upcoming events', value: stats.upcoming_events },
  ]

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          A quick look at your events and registrations.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((card, i) => (
          <div
            key={card.label}
            className={`rounded-xl border border-slate-200 border-l-4 bg-white p-5 shadow-sm ${
              ACCENT_BORDERS[i % ACCENT_BORDERS.length]
            }`}
          >
            <div className="text-3xl font-bold leading-tight text-slate-900">{card.value}</div>
            <div className="mt-1 text-sm text-slate-500">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/admin/events"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white no-underline transition hover:bg-indigo-700"
        >
          Manage events
        </Link>
        <Link
          to="/admin/events/new"
          className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 no-underline transition hover:bg-slate-100"
        >
          Create new event
        </Link>
      </div>
    </>
  )
}