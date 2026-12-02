import { Link } from 'react-router-dom'

import { EmptyState } from '../components/Feedback'

export default function NotFoundPage({
  title = 'Page not found',
  text = 'The page you are looking for does not exist.',
}) {
  return (
    <EmptyState title={title} text={text}>
      <Link
        to="/"
        className="inline-flex h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white no-underline transition hover:bg-indigo-700"
      >
        Back to all events
      </Link>
    </EmptyState>
  )
}