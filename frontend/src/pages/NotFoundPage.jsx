import { Link } from 'react-router-dom'

import { EmptyState } from '../components/Feedback'

export default function NotFoundPage({
  title = 'Page not found',
  text = 'The page you are looking for does not exist.',
}) {
  return (
    <EmptyState title={title} text={text}>
      <Link to="/" className="btn btn-primary">
        Back to all events
      </Link>
    </EmptyState>
  )
}