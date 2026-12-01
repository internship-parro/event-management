import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAuth } from '../auth/context'

// Wraps every admin page: no token means you are sent to the login page.
export default function RequireAdmin() {
  const { isAdmin } = useAuth()
  const location = useLocation()
  if (!isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}