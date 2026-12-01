import { Link, NavLink, Route, Routes } from 'react-router-dom'

import EventDetailPage from './pages/EventDetailPage'
import EventsPage from './pages/EventsPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            Campus Events
          </Link>
          <nav aria-label="Main">
            <NavLink to="/" end>
              Events
            </NavLink>
          </nav>
        </div>
      </header>

      <main id="main" className="container">
        <Routes>
          <Route path="/" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container">Campus Events</div>
      </footer>
    </div>
  )
}