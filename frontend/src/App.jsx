import { Link, NavLink, Route, Routes } from 'react-router-dom'

import { useAuth } from './auth/context'
import RequireAdmin from './components/RequireAdmin'
import AdminDashboardPage from './pages/AdminDashboardPage'
import AdminEventFormPage from './pages/AdminEventFormPage'
import AdminEventsPage from './pages/AdminEventsPage'
import AdminLoginPage from './pages/AdminLoginPage'
import AdminRegistrationsPage from './pages/AdminRegistrationsPage'
import EventDetailPage from './pages/EventDetailPage'
import EventsPage from './pages/EventsPage'
import NotFoundPage from './pages/NotFoundPage'

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  )
}

export default function App() {
  const { isAdmin, logout } = useAuth()

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <CalendarIcon />
            </span>
            Campus Events
          </Link>
          <nav aria-label="Main">
            <NavLink to="/" end>
              Events
            </NavLink>
            {isAdmin ? (
              <>
                <NavLink to="/admin" end>
                  Dashboard
                </NavLink>
                <NavLink to="/admin/events">Manage events</NavLink>
                <button type="button" className="nav-button" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <NavLink to="/admin/login">Admin login</NavLink>
            )}
          </nav>
        </div>
      </header>

      <main id="main" className="container">
        <Routes>
          <Route path="/" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<RequireAdmin />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route path="events/new" element={<AdminEventFormPage />} />
            <Route path="events/:id/edit" element={<AdminEventFormPage />} />
            <Route path="events/:id/registrations" element={<AdminRegistrationsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Campus Events</span>
          <span>Browse, register and manage events</span>
        </div>
      </footer>
    </div>
  )
}