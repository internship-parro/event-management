import { useState } from 'react'
import Field from './Field'
import { api } from '../api/client'

const EMPTY = { full_name: '', email: '', phone: '' }

// Same rules as the server. The server checks again, so this is only for speed.
function validate(values) {
  const errors = {}

  const name = values.full_name.trim().replace(/\s+/g, ' ')
  if (!name) errors.full_name = 'This field is required.'
  else if (name.length < 2) errors.full_name = 'Name must be at least 2 characters.'
  else if (name.length > 120) errors.full_name = 'Name must be 120 characters or fewer.'
  else if (!/^[\p{L} .'-]+$/u.test(name))
    errors.full_name = 'Name can contain only letters, spaces, dots, apostrophes and hyphens.'

  const email = values.email.trim()
  if (!email) errors.email = 'This field is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = 'Enter a valid email address.'

  const phone = values.phone.replace(/[\s\-()]/g, '')
  if (!phone) errors.phone = 'This field is required.'
  else if (!/^\+?\d{10,15}$/.test(phone))
    errors.phone = 'Enter a valid phone number (10 to 15 digits, optionally starting with +).'

  return errors
}

export default function RegistrationForm({ eventId, onSuccess, onRefresh }) {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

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
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      const data = await api(`/api/events/${eventId}/register`, {
        method: 'POST',
        body: JSON.stringify(values),
      })
      setValues(EMPTY)
      onSuccess(data.message)
    } catch (err) {
      if (err.status === 422 && err.fieldErrors) {
        setErrors(err.fieldErrors)
      } else {
        setFormError(err.message)
        // The event may have just become full or closed, so refresh its details.
        if ([400, 404, 409].includes(err.status)) onRefresh()
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={submitting}>
      <h2 className="text-lg font-semibold text-slate-900">Register for this event</h2>
      <p className="mt-1 mb-4 text-sm text-slate-500">All fields are required.</p>

      {formError && (
        <div
          className="mb-4 rounded-lg border border-red-200 border-l-4 border-l-red-600 bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {formError}
        </div>
      )}

      <Field
        id="full_name"
        name="full_name"
        label="Full name"
        type="text"
        autoComplete="name"
        value={values.full_name}
        onChange={handleChange}
        error={errors.full_name}
      />
      <Field
        id="email"
        name="email"
        label="Email address"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={handleChange}
        error={errors.email}
      />
      <Field
        id="phone"
        name="phone"
        label="Contact number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={values.phone}
        onChange={handleChange}
        error={errors.phone}
        hint="10 to 15 digits, for example 9876543210"
      />

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-65"
      >
        {submitting ? (
          <>
            <span
              className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
              aria-hidden="true"
            />
            Registering...
          </>
        ) : (
          'Register'
        )}
      </button>
    </form>
  )
}