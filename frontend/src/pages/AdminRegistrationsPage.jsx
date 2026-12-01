import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { api } from '../api/client'
import { EmptyState, ErrorBox, Loading } from '../components/Feedback'
import { formatDateTime } from '../utils/format'
import NotFoundPage from './NotFoundPage'

function Registrations({ id }) {
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('') // the search text after a short pause in typing
  const [data, setData] = useState(null)
  const [loadedQuery, setLoadedQuery] = useState('')
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    document.title = 'Registrations | Campus Events'
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let ignore = false
    api(`/api/admin/events/${id}/registrations?search=${encodeURIComponent(query)}`, {
      auth: true,
    })
      .then((res) => {
        if (!ignore) {
          setData(res)
          setLoadedQuery(query)
          setError(null)
        }
      })
      .catch((err) => {
        if (!ignore) setError(err)
      })
    return () => {
      ignore = true
    }
  }, [id, query, attempt])

  function retry() {
    setError(null)
    setAttempt((n) => n + 1)
  }

  if (!data) {
    if (error) {
      if (error.status === 404) {
        return <NotFoundPage title="Event not found" text="This event does not exist." />
      }
      return <ErrorBox message={error.message} onRetry={retry} />
    }
    return <Loading text="Loading registrations..." />
  }

  const searching = loadedQuery !== query

  let body
  if (data.total_registered === 0) {
    body = (
      <EmptyState
        title="No registrations yet"
        text="Nobody has registered for this event so far."
      />
    )
  } else if (data.items.length === 0) {
    body = (
      <EmptyState title="No matches" text="No registration matches your search.">
        <button type="button" className="btn" onClick={() => setSearch('')}>
          Clear search
        </button>
      </EmptyState>
    )
  } else {
    body = (
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Registered on</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((r) => (
              <tr key={r.id}>
                <td data-label="Name">{r.full_name}</td>
                <td data-label="Email">{r.email}</td>
                <td data-label="Phone">{r.phone}</td>
                <td data-label="Registered on">{formatDateTime(r.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <>
      <Link to="/admin/events" className="back-link">
        &larr; All events
      </Link>
      <div className="page-head">
        <h1>Registrations</h1>
        <p>{data.event_title}</p>
      </div>

      <div className="summary" style={{ marginTop: 14 }}>
        <span>
          Total registered: <strong>{data.total_registered}</strong>
        </span>
        {loadedQuery && (
          <span>
            Matching &quot;{loadedQuery}&quot;: <strong>{data.matched}</strong>
          </span>
        )}
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error.message}{' '}
          <button type="button" className="link-button" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      <div className="search">
        <label className="sr-only" htmlFor="search">
          Search registrations by name or email
        </label>
        <input
          id="search"
          type="search"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div aria-busy={searching} style={{ opacity: searching ? 0.6 : 1 }}>
        {body}
      </div>
    </>
  )
}

export default function AdminRegistrationsPage() {
  const { id } = useParams()
  if (!/^\d+$/.test(id)) {
    return <NotFoundPage title="Event not found" text="This event does not exist." />
  }
  return <Registrations key={id} id={id} />
}