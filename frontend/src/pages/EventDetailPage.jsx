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
    <div className="notice">
      <h2>{title}</h2>
      <p>{text}</p>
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
      <div className="alert alert-success" role="status">
        <strong>Registration successful</strong>
        <p>{successMessage}</p>
        <button type="button" className="btn" onClick={() => setSuccessMessage('')}>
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
      <Link to="/" className="back-link">
        &larr; All events
      </Link>

      <div className="hero">
        <Banner event={event} className="hero-media" />
      </div>

      <div className="detail-grid">
        <section className="panel">
          <div className="title-row">
            <h1>{event.title}</h1>
            <StatusBadge event={event} />
          </div>

          <dl className="facts">
            <div>
              <dt>Date and time</dt>
              <dd>{formatDateTime(event.start_at)}</dd>
            </div>
            <div>
              <dt>Venue</dt>
              <dd>{event.venue}</dd>
            </div>
            <div>
              <dt>Registration deadline</dt>
              <dd>
                {event.registration_deadline
                  ? formatDateTime(event.registration_deadline)
                  : 'No deadline'}
              </dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>
                {spotsText(event)} ({event.registered_count} registered)
              </dd>
            </div>
          </dl>

          <h2>About this event</h2>
          <p className="description">{event.description}</p>
        </section>

        <aside className="panel register-panel">{panel}</aside>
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