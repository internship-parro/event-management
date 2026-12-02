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
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  )
}

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-indigo-50 text-indigo-600'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`

export default function App() {
  const { isAdmin, logout } = useAuth()

  return (
    <div className="flex min-h-screen flex-col">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        href="#main"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 no-underline"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
              <CalendarIcon />
            </span>
            Campus Events
          </Link>

          <nav aria-label="Main" className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Events
            </NavLink>
            {isAdmin ? (
              <>
                <NavLink to="/admin" end className={navLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/admin/events" className={navLinkClass}>
                  Manage events
                </NavLink>
                <button
                  type="button"
                  className="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                  onClick={logout}
                >
                  Log out
                </button>
              </>
            ) : (
              <NavLink to="/admin/login" className={navLinkClass}>
                Admin login
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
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

      <footer className="border-t border-slate-200 bg-white py-6 text-sm text-slate-500">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-2 px-4 sm:px-6">
          <span>Campus Events</span>
          <span>Browse, register and manage events</span>
        </div>
      </footer>
    </div>
  )
}