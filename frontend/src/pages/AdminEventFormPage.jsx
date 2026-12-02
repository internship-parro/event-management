import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { api } from '../api/client'
import Field from '../components/Field'
import { ErrorBox, Loading } from '../components/Feedback'
import NotFoundPage from './NotFoundPage'

const EMPTY = {
  title: '',
  venue: '',
  description: '',
  start_at: '',
  registration_deadline: '',
  capacity: '',
  banner_url: '',
}

// "2026-12-14T16:00:00" -> "2026-12-14T16:00" (what a datetime-local input needs)
function toInputValue(iso) {
  return iso ? iso.slice(0, 16) : ''
}

// Quick checks for speed. The server checks everything again.
function validate(values, isNew) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'This field is required.'
  if (!values.venue.trim()) errors.venue = 'This field is required.'
  if (!values.description.trim()) errors.description = 'This field is required.'

  if (!values.start_at) {
    errors.start_at = 'This field is required.'
  } else if (isNew && new Date(values.start_at) <= new Date()) {
    errors.start_at = 'The start time must be in the future.'
  }

  if (values.registration_deadline && values.start_at && values.registration_deadline > values.start_at) {
    errors.registration_deadline = 'The registration deadline must be on or before the event start.'
  }

  if (values.capacity !== '') {
    const n = Number(values.capacity)
    if (!Number.isInteger(n) || n < 1 || n > 100000) {
      errors.capacity = 'Capacity must be a whole number between 1 and 100000, or empty for no limit.'
    }
  }

  const banner = values.banner_url.trim()
  if (banner && !/^https?:\/\/\S+$/.test(banner)) {
    errors.banner_url = 'Enter a valid link starting with http:// or https://'
  }
  return errors
}

function EventForm({ id }) {
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    document.title = `${isEdit ? 'Edit event' : 'New event'} | Campus Events`
  }, [isEdit])

  useEffect(() => {
    if (!isEdit) return undefined
    let ignore = false
    api(`/api/events/${id}`)
      .then((ev) => {
        if (ignore) return
        setValues({
          title: ev.title,
          venue: ev.venue,
          description: ev.description,
          start_at: toInputValue(ev.start_at),
          registration_deadline: toInputValue(ev.registration_deadline),
          capacity: ev.capacity == null ? '' : String(ev.capacity),
          banner_url: ev.banner_url || '',
        })
      })
      .catch((err) => {
        if (!ignore) setLoadError(err)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [id, isEdit, reloadKey])

  function handleChange(e) {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setFormError('')

    const found = validate(values, !isEdit)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const payload = {
      title: values.title,
      venue: values.venue,
      description: values.description,
      start_at: values.start_at,
      registration_deadline: values.registration_deadline || null,
      capacity: values.capacity === '' ? null : Number(values.capacity),
      banner_url: values.banner_url.trim() || null,
    }

    setSubmitting(true)
    try {
      await api(isEdit ? `/api/admin/events/${id}` : '/api/admin/events', {
        method: isEdit ? 'PUT' : 'POST',
        auth: true,
        body: JSON.stringify(payload),
      })
      navigate('/admin/events', {
        state: { notice: isEdit ? 'Event updated.' : 'Event created.' },
      })
    } catch (err) {
      if (err.status === 422 && err.fieldErrors) setErrors(err.fieldErrors)
      setFormError(err.message)
      setSubmitting(false)
    }
  }

  if (loading) return <Loading text="Loading event..." />
  if (loadError) {
    if (loadError.status === 404) {
      return <NotFoundPage title="Event not found" text="This event does not exist." />
    }
    return (
      <ErrorBox
        message={loadError.message}
        onRetry={() => {
          setLoadError(null)
          setLoading(true)
          setReloadKey((n) => n + 1)
        }}
      />
    )
  }

  return (
    <div className="max-w-2xl">
      <Link
        to="/admin/events"
        className="mb-4 inline-block text-sm font-semibold text-indigo-600 no-underline hover:underline"
      >
        &larr; All events
      </Link>

      <form
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={submitting}
      >
        <h1 className="mb-5 text-2xl font-bold text-slate-900">
          {isEdit ? 'Edit event' : 'Create event'}
        </h1>

        {formError && (
          <div
            className="mb-4 rounded-lg border border-red-200 border-l-4 border-l-red-600 bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            {formError}
          </div>
        )}

        <Field
          id="title"
          name="title"
          label="Title"
          type="text"
          value={values.title}
          onChange={handleChange}
          error={errors.title}
        />
        <Field
          id="venue"
          name="venue"
          label="Venue"
          type="text"
          value={values.venue}
          onChange={handleChange}
          error={errors.venue}
        />
        <Field
          id="description"
          name="description"
          label="Description"
          as="textarea"
          rows={6}
          value={values.description}
          onChange={handleChange}
          error={errors.description}
        />
        <Field
          id="start_at"
          name="start_at"
          label="Start date and time"
          type="datetime-local"
          value={values.start_at}
          onChange={handleChange}
          error={errors.start_at}
        />
        <Field
          id="registration_deadline"
          name="registration_deadline"
          label="Registration deadline (optional)"
          type="datetime-local"
          value={values.registration_deadline}
          onChange={handleChange}
          error={errors.registration_deadline}
          hint="Leave empty for no deadline."
        />
        <Field
          id="capacity"
          name="capacity"
          label="Capacity (optional)"
          type="number"
          min="1"
          inputMode="numeric"
          value={values.capacity}
          onChange={handleChange}
          error={errors.capacity}
          hint="Leave empty for unlimited spots."
        />
        <Field
          id="banner_url"
          name="banner_url"
          label="Banner image link (optional)"
          type="url"
          value={values.banner_url}
          onChange={handleChange}
          error={errors.banner_url}
          hint="A link starting with https://"
        />

        <div className="mt-2 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-65"
          >
            {submitting ? (
              <>
                <span
                  className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  aria-hidden="true"
                />
                Saving...
              </>
            ) : isEdit ? (
              'Save changes'
            ) : (
              'Create event'
            )}
          </button>
          <Link
            to="/admin/events"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 no-underline transition hover:bg-slate-100"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}

export default function AdminEventFormPage() {
  const { id } = useParams()
  if (id !== undefined && !/^\d+$/.test(id)) {
    return <NotFoundPage title="Event not found" text="This event does not exist." />
  }
  // key resets the form when you move between "new" and an existing event
  return <EventForm key={id ?? 'new'} id={id} />
}