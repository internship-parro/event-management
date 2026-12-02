import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { api } from '../api/client'
import { EmptyState, ErrorBox, Loading } from '../components/Feedback'
import { formatDateTime } from '../utils/format'
import NotFoundPage from './NotFoundPage'

function escapeCsv(value) {
  const str = String(value ?? '')
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function Registrations({ id }) {
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('') // the search text after a short pause in typing
  const [data, setData] = useState(null)
  const [loadedQuery, setLoadedQuery] = useState('')
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [copied, setCopied] = useState(false)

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

  async function handleCopyEmails() {
    if (!data?.items?.length) return
    const emails = data.items.map((r) => r.email).join(', ')
    try {
      await navigator.clipboard.writeText(emails)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback if clipboard permission is blocked
      window.prompt('Copy attendee emails:', emails)
    }
  }

  function handleExportCsv() {
    if (!data?.items?.length) return
    const headers = ['Name', 'Email', 'Phone', 'Registered on']
    const rows = data.items.map((r) => [
      escapeCsv(r.full_name),
      escapeCsv(r.email),
      escapeCsv(r.phone),
      escapeCsv(formatDateTime(r.created_at)),
    ])
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    const safeTitle = (data.event_title || 'event')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    link.href = url
    link.download = `${safeTitle}-registrations.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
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
  const hasItems = data.items.length > 0

  let body
  if (data.total_registered === 0) {
    body = (
      <EmptyState
        title="No registrations yet"
        text="Nobody has registered for this event so far."
      />
    )
  } else if (!hasItems) {
    body = (
      <EmptyState title="No matches" text="No registration matches your search.">
        <button
          type="button"
          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
          onClick={() => setSearch('')}
        >
          Clear search
        </button>
      </EmptyState>
    )
  } else {
    body = (
      <>
        {/* Desktop table */}
        <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Registered on</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
              {data.items.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{r.full_name}</td>
                  <td className="px-4 py-3">{r.email}</td>
                  <td className="px-4 py-3">{r.phone}</td>
                  <td className="px-4 py-3">{formatDateTime(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked cards */}
        <div className="space-y-3 md:hidden">
          {data.items.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="font-semibold text-slate-900">{r.full_name}</div>
              <dl className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="font-medium text-slate-500">Email</dt>
                  <dd className="break-all text-right text-slate-900">{r.email}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="font-medium text-slate-500">Phone</dt>
                  <dd className="text-right text-slate-900">{r.phone}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="font-medium text-slate-500">Registered on</dt>
                  <dd className="text-right text-slate-900">{formatDateTime(r.created_at)}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </>
    )
  }

  return (
    <>
      <Link
        to="/admin/events"
        className="mb-4 inline-block text-sm font-semibold text-indigo-600 no-underline hover:underline"
      >
        &larr; All events
      </Link>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Registrations</h1>
        <p className="mt-1 text-sm text-slate-500">{data.event_title}</p>
      </div>

      <div className="mb-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
        <span>
          Total registered: <strong className="text-slate-900">{data.total_registered}</strong>
        </span>
        {loadedQuery && (
          <span>
            Matching &quot;{loadedQuery}&quot;:{' '}
            <strong className="text-slate-900">{data.matched}</strong>
          </span>
        )}
      </div>

      {error && (
        <div
          className="mb-4 rounded-lg border border-red-200 border-l-4 border-l-red-600 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {error.message}{' '}
          <button
            type="button"
            className="cursor-pointer font-semibold underline"
            onClick={retry}
          >
            Try again
          </button>
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-md">
          <label className="sr-only" htmlFor="search">
            Search registrations by name or email
          </label>
          <input
            id="search"
            type="search"
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base text-slate-900 transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!hasItems}
            onClick={handleCopyEmails}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copied ? 'Copied!' : 'Copy emails'}
          </button>
          <button
            type="button"
            disabled={!hasItems}
            onClick={handleExportCsv}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div aria-busy={searching} className={searching ? 'opacity-60' : 'opacity-100'}>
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