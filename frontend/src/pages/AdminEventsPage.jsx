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
        <Link
          to="/admin/events/new"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white no-underline transition hover:bg-indigo-700"
        >
          Create event
        </Link>
      </EmptyState>
    )
  } else {
    content = (
      <>
        {/* Desktop table */}
        <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Date and time</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Registrations</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {events.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{e.title}</div>
                    <div className="text-slate-500">{e.venue}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{formatDateTime(e.start_at)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge event={e} />
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {e.registered_count}
                    {e.capacity != null ? ` / ${e.capacity}` : ''}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Link
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 no-underline transition hover:bg-slate-100"
                        to={`/admin/events/${e.id}/registrations`}
                      >
                        Registrations
                      </Link>
                      <Link
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 no-underline transition hover:bg-slate-100"
                        to={`/admin/events/${e.id}/edit`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                        onClick={() => setToDelete(e)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked cards */}
        <div className="space-y-3 md:hidden">
          {events.map((e) => (
            <div
              key={e.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900">{e.title}</div>
                  <div className="text-sm text-slate-500">{e.venue}</div>
                </div>
                <StatusBadge event={e} />
              </div>

              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="font-medium text-slate-500">Date and time</dt>
                  <dd className="text-right text-slate-900">{formatDateTime(e.start_at)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="font-medium text-slate-500">Registrations</dt>
                  <dd className="text-right text-slate-900">
                    {e.registered_count}
                    {e.capacity != null ? ` / ${e.capacity}` : ''}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 no-underline transition hover:bg-slate-100"
                  to={`/admin/events/${e.id}/registrations`}
                >
                  Registrations
                </Link>
                <Link
                  className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 no-underline transition hover:bg-slate-100"
                  to={`/admin/events/${e.id}/edit`}
                >
                  Edit
                </Link>
                <button
                  type="button"
                  className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-white px-3 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                  onClick={() => setToDelete(e)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </>
    )
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Manage events</h1>
        <Link
          to="/admin/events/new"
          className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white no-underline transition hover:bg-indigo-700 sm:w-auto"
        >
          Create event
        </Link>
      </div>

      {notice && (
        <div
          className={`mb-4 rounded-lg border border-l-4 p-3 text-sm ${
            notice.type === 'success'
              ? 'border-emerald-200 border-l-emerald-600 bg-emerald-50 text-emerald-900'
              : 'border-red-200 border-l-red-600 bg-red-50 text-red-700'
          }`}
          role={notice.type === 'success' ? 'status' : 'alert'}
        >
          {notice.text}{' '}
          <button
            type="button"
            className="cursor-pointer font-semibold underline"
            onClick={() => setNotice(null)}
          >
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
            <p className="font-semibold text-slate-900">{toDelete.title}</p>
            <p className="mt-1">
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