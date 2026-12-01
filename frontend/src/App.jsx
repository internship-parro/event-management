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
        <div className="container">Campus Events</div>
      </footer>
    </div>
  )
}