import { Link } from 'react-router-dom'

import { formatDateTime, spotsText } from '../utils/format'
import Banner from './Banner'
import StatusBadge from './StatusBadge'

export default function EventCard({ event }) {
  const isPast = event.status === 'past'
  const start = new Date(event.start_at)
  const day = start.getDate()
  const month = start.toLocaleString('en-IN', { month: 'short' })

  return (
    <Link
      to={`/events/${event.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-inherit no-underline shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
    >
      <div className="relative overflow-hidden">
        <Banner
          event={event}
          className={`aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.03] ${
            isPast ? 'opacity-85 grayscale' : ''
          }`}
        />
        <span
          className="absolute top-3 left-3 flex min-w-12 flex-col items-center rounded-lg bg-white px-2 py-1 text-center leading-tight text-slate-900 shadow-sm"
          aria-hidden="true"
        >
          <strong className="text-lg font-bold">{day}</strong>
          <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            {month}
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <StatusBadge event={event} />
        <h2 className="mt-1 line-clamp-2 text-lg font-semibold wrap-break-word text-slate-900">
          {event.title}
        </h2>
        <p className="text-sm text-slate-500">{formatDateTime(event.start_at)}</p>
        <p className="text-sm text-slate-500">{event.venue}</p>
        <p className="line-clamp-2 text-sm wrap-break-word text-slate-500">{event.description}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-sm text-slate-500">
          <span>{isPast ? `${event.registered_count} registered` : spotsText(event)}</span>
          <span className="font-semibold text-indigo-600">View details</span>
        </div>
      </div>
    </Link>
  )
}