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
  const [search, setSearch] = useState('')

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

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    const filtered = events.filter((e) => {
      const matchesTab = filter === 'all' || e.status === filter
      if (!matchesTab) return false
      if (!q) return true
      return (
        e.title.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        (e.description && e.description.toLowerCase().includes(q))
      )
    })
    return sortEvents(filtered)
  }, [events, filter, search])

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
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter events">
            {TABS.map((tab) => {
              const isActive = filter === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setFilter(tab.key)}
                  className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                  <span className="ml-2 font-semibold opacity-85">{counts[tab.key]}</span>
                </button>
              )
            })}
          </div>

          <div className="w-full md:max-w-xs">
            <label className="sr-only" htmlFor="event-search">
              Search events by title, venue, or description
            </label>
            <input
              id="event-search"
              type="search"
              placeholder="Search events or venues..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
            />
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            title="No matching events"
            text={
              search.trim()
                ? 'No events match your search and filter.'
                : 'No events in this category. Try another filter.'
            }
          >
            <button
              type="button"
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
              onClick={() => {
                setFilter('all')
                setSearch('')
              }}
            >
              Show all events
            </button>
          </EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
      <section className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 px-6 py-10 text-white shadow-md sm:px-8 sm:py-12">
        <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">Discover campus events</h1>
        <p className="mt-2 max-w-xl text-base text-white/90 sm:text-lg">
          Browse what is coming up and register in under a minute.
        </p>
      </section>
      {content}
    </>
  )
}