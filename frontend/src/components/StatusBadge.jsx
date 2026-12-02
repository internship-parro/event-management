import { statusInfo } from '../utils/format'

const TONE_STYLES = {
  open: 'bg-emerald-100 text-emerald-800',
  closed: 'bg-amber-100 text-amber-800',
  full: 'bg-red-100 text-red-800',
  past: 'bg-slate-200 text-slate-700',
}

export default function StatusBadge({ event }) {
  const { label, tone } = statusInfo(event)
  const style = TONE_STYLES[tone] || TONE_STYLES.past

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  )
}