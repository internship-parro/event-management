import { useEffect, useMemo, useState } from 'react'

import { api } from '../api/client'
import EventCard from '../components/EventCard'
import { EmptyState, ErrorBox, Loading } from '../components/Feedback'
import { sortEvents } from '../utils/format'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open for registration' },
  { key: 'closed', label: 'Registration closed' },
  { key: 'past', label: 'Past' },
]

export default function EventsPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    document.title = 'Events | Campus Events'
  }, [])

  useEffect(() => {
    let ignore = false
    api('/api/events')
      .then((data) => {
        if (!ignore) setEvents(data)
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

  const counts = useMemo(() => {
    const result = { all: events.length, open: 0, closed: 0, past: 0 }
    events.forEach((e) => {
      result[e.status] += 1
    })
    return result
  }, [events])

  const visible = useMemo(
    () => sortEvents(filter === 'all' ? events : events.filter((e) => e.status === filter)),
    [events, filter],
  )

  function retry() {
    setError('')
    setLoading(true)
    setAttempt((n) => n + 1)
  }

  let content
  if (loading) {
    content = <Loading text="Loading events..." />
  } else if (error) {
    content = <ErrorBox message={error} onRetry={retry} />
  } else if (events.length === 0) {
    content = (
      <EmptyState
        title="No events yet"
        text="There are no events right now. Please check back soon."
      />
    )
  } else {
    content = (
      <>
        <div className="tabs" role="group" aria-label="Filter events">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className="tab"
              aria-pressed={filter === tab.key}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
              <span className="count">{counts[tab.key]}</span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <EmptyState title="No events in this category" text="Try another filter.">
            <button type="button" className="btn" onClick={() => setFilter('all')}>
              Show all events
            </button>
          </EmptyState>
        ) : (
          <div className="grid">
            {visible.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </>
    )
  }

  return (
    <>
     <section className="hero-banner">
        <h1>Discover campus events</h1>
        <p>Browse what is coming up and register in under a minute.</p>
      </section>
      {content}
    </>
  )
}