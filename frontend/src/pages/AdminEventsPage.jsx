import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { api } from '../api/client'
import ConfirmDialog from '../components/ConfirmDialog'
import { EmptyState, ErrorBox, Loading } from '../components/Feedback'
import StatusBadge from '../components/StatusBadge'
import { formatDateTime } from '../utils/format'

export default function AdminEventsPage() {
  const location = useLocation()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState(
    location.state?.notice ? { type: 'success', text: location.state.notice } : null,
  )

  useEffect(() => {
    document.title = 'Manage events | Campus Events'
  }, [])

  useEffect(() => {
    let ignore = false
    api('/api/admin/events', { auth: true })
      .then((data) => {
        if (!ignore) {
          setEvents(data)
          setError('')
        }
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

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    try {
      const data = await api(`/api/admin/events/${toDelete.id}`, {
        method: 'DELETE',
        auth: true,
      })
      setEvents((list) => list.filter((e) => e.id !== toDelete.id))
      setNotice({ type: 'success', text: data.message })
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
      if (err.status === 404) setAttempt((n) => n + 1) // it was already gone: refresh
    } finally {
      setDeleting(false)
      setToDelete(null)
    }
  }

  let content
  if (loading) {
    content = <Loading text="Loading events..." />
  } else if (error) {
    content = <ErrorBox message={error} onRetry={retry} />
  } else if (events.length === 0) {
    content = (
      <EmptyState title="No events yet" text="Create your first event to get started.">
        <Link to="/admin/events/new" className="btn btn-primary">
          Create event
        </Link>
      </EmptyState>
    )
  } else {
    content = (
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Date and time</th>
              <th>Status</th>
              <th>Registrations</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <td data-label="Event">
                  <strong>{e.title}</strong>
                  <div className="muted">{e.venue}</div>
                </td>
                <td data-label="Date and time">{formatDateTime(e.start_at)}</td>
                <td data-label="Status">
                  <StatusBadge event={e} />
                </td>
                <td data-label="Registrations">
                  {e.registered_count}
                  {e.capacity != null ? ` / ${e.capacity}` : ''}
                </td>
                <td data-label="Actions" className="actions">
                  <Link className="btn btn-small" to={`/admin/events/${e.id}/registrations`}>
                    Registrations
                  </Link>
                  <Link className="btn btn-small" to={`/admin/events/${e.id}/edit`}>
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="btn btn-small btn-danger"
                    onClick={() => setToDelete(e)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <>
      <div className="page-head-row">
        <h1>Manage events</h1>
        <Link to="/admin/events/new" className="btn btn-primary">
          Create event
        </Link>
      </div>

      {notice && (
        <div
          className={`alert ${notice.type === 'success' ? 'alert-success' : 'alert-error'}`}
          role={notice.type === 'success' ? 'status' : 'alert'}
        >
          {notice.text}{' '}
          <button type="button" className="link-button" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      )}

      {content}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this event?"
        confirmLabel="Delete event"
        busyLabel="Deleting..."
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        {toDelete && (
          <>
            <p>
              <strong>{toDelete.title}</strong>
            </p>
            <p>
              {toDelete.registered_count > 0
                ? `This will also permanently delete its ${toDelete.registered_count} registration(s).`
                : 'This event has no registrations.'}{' '}
              This cannot be undone.
            </p>
          </>
        )}
      </ConfirmDialog>
    </>
  )
}