import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { api } from '../api/client'
import Banner from '../components/Banner'
import { ErrorBox, Loading } from '../components/Feedback'
import RegistrationForm from '../components/RegistrationForm'
import StatusBadge from '../components/StatusBadge'
import { formatDateTime, spotsText } from '../utils/format'
import NotFoundPage from './NotFoundPage'

function ClosedNotice({ event }) {
  let title = 'Registration closed'
  let text = 'This event is no longer accepting registrations.'
  if (event.status === 'past') {
    title = 'This event has ended'
    text = 'This event has already taken place, so registration is not available.'
  } else if (event.closed_reason === 'full') {
    title = 'This event is full'
    text = 'All spots have been taken.'
  } else if (event.closed_reason === 'deadline') {
    title = 'Registration closed'
    text = `The registration deadline (${formatDateTime(event.registration_deadline)}) has passed.`
  }
  return (
    <div className="rounded-lg bg-slate-100 p-4">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-700">{text}</p>
    </div>
  )
}

function EventDetail({ id }) {
  const [event, setEvent] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let ignore = false
    api(`/api/events/${id}`)
      .then((data) => {
        if (!ignore) {
          setEvent(data)
          setError(null)
        }
      })
      .catch((err) => {
        if (!ignore) setError(err)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [id, reloadKey])

  useEffect(() => {
    document.title = event ? `${event.title} | Campus Events` : 'Event | Campus Events'
  }, [event])

  function refresh() {
    setReloadKey((n) => n + 1)
  }

  function retry() {
    setError(null)
    setLoading(true)
    refresh()
  }

  if (loading) return <Loading text="Loading event..." />

  if (error && !event) {
    if (error.status === 404) {
      return (
        <NotFoundPage
          title="Event not found"
          text="This event does not exist or may have been removed."
        />
      )
    }
    return <ErrorBox message={error.message} onRetry={retry} />
  }

  let panel
  if (successMessage) {
    panel = (
      <div
        className="rounded-lg border border-emerald-200 border-l-4 border-l-emerald-600 bg-emerald-50 p-4 text-sm text-emerald-900"
        role="status"
      >
        <strong className="font-semibold">Registration successful</strong>
        <p className="mt-1 mb-3">{successMessage}</p>
        <button
          type="button"
          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
          onClick={() => setSuccessMessage('')}
        >
          Register another person
        </button>
      </div>
    )
  } else if (event.status === 'open') {
    panel = (
      <RegistrationForm
        eventId={event.id}
        onSuccess={(message) => {
          setSuccessMessage(message)
          refresh()
        }}
        onRefresh={refresh}
      />
    )
  } else {
    panel = <ClosedNotice event={event} />
  }

  return (
    <article>
      <Link
        to="/"
        className="mb-4 inline-block text-sm font-semibold text-indigo-600 no-underline hover:underline"
      >
        &larr; All events
      </Link>

      <div className="mb-6 overflow-hidden rounded-xl border border-slate-200">
        <Banner event={event} className="aspect-21/9 max-h-80 w-full object-cover" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold wrap-break-word text-slate-900 sm:text-3xl">
              {event.title}
            </h1>
            <StatusBadge event={event} />
          </div>

          <dl className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Date and time
              </dt>
              <dd className="mt-1 font-semibold text-slate-900">{formatDateTime(event.start_at)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Venue
              </dt>
              <dd className="mt-1 font-semibold text-slate-900">{event.venue}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Registration deadline
              </dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {event.registration_deadline
                  ? formatDateTime(event.registration_deadline)
                  : 'No deadline'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Availability
              </dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {spotsText(event)} ({event.registered_count} registered)
              </dd>
            </div>
          </dl>

          <h2 className="mb-2 text-lg font-semibold text-slate-900">About this event</h2>
          <p className="whitespace-pre-line wrap-break-word text-slate-700">{event.description}</p>
        </section>

        <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-20">
          {panel}
        </aside>
      </div>
    </article>
  )
}

export default function EventDetailPage() {
  const { id } = useParams()
  if (!/^\d+$/.test(id)) {
    return <NotFoundPage title="Event not found" text="This event does not exist." />
  }
  // key={id} resets all state when you move from one event to another
  return <EventDetail key={id} id={id} />
}