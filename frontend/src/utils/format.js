const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function formatDateTime(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date)
}

export function statusInfo(event) {
  if (event.status === 'past') return { label: 'Past event', tone: 'past' }
  if (event.status === 'closed') {
    return event.closed_reason === 'full'
      ? { label: 'Event full', tone: 'full' }
      : { label: 'Registration closed', tone: 'closed' }
  }
  return { label: 'Registration open', tone: 'open' }
}

export function spotsText(event) {
  if (event.capacity == null) return 'Unlimited spots'
  if (event.spots_left === 0) return 'No spots left'
  return `${event.spots_left} of ${event.capacity} spots left`
}

// Upcoming events first (soonest on top), then past events (most recent first).
export function sortEvents(events) {
  const byStart = (a, b) => new Date(a.start_at) - new Date(b.start_at)
  const upcoming = events.filter((e) => e.status !== 'past').sort(byStart)
  const past = events.filter((e) => e.status === 'past').sort((a, b) => byStart(b, a))
  return [...upcoming, ...past]
}