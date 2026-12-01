import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { api } from '../api/client'
import { ErrorBox, Loading } from '../components/Feedback'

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
      <div className="page-head">
        <h1>Dashboard</h1>
        <p>A quick look at your events and registrations.</p>
      </div>

      <div className="stats" style={{ marginTop: 18 }}>
        {cards.map((card) => (
          <div className="stat" key={card.label}>
            <div className="stat-value">{card.value}</div>
            <div className="stat-label">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="button-row">
        <Link to="/admin/events" className="btn btn-primary">
          Manage events
        </Link>
        <Link to="/admin/events/new" className="btn">
          Create new event
        </Link>
      </div>
    </>
  )
}