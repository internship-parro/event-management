import { Link } from 'react-router-dom'

import { formatDateTime, spotsText } from '../utils/format'
import Banner from './Banner'
import StatusBadge from './StatusBadge'

export default function EventCard({ event }) {
  const isPast = event.status === 'past'
  return (
    <Link to={`/events/${event.id}`} className={`card${isPast ? ' card-past' : ''}`}>
      <Banner event={event} className="card-media" />
      <div className="card-body">
        <StatusBadge event={event} />
        <h2 className="card-title">{event.title}</h2>
        <p className="card-meta">{formatDateTime(event.start_at)}</p>
        <p className="card-meta">{event.venue}</p>
        <p className="card-desc">{event.description}</p>
        <div className="card-foot">
          <span>{isPast ? `${event.registered_count} registered` : spotsText(event)}</span>
          <span className="link-text">View details</span>
        </div>
      </div>
    </Link>
  )
}