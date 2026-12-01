import { statusInfo } from '../utils/format'

export default function StatusBadge({ event }) {
  const { label, tone } = statusInfo(event)
  return <span className={`badge badge-${tone}`}>{label}</span>
}