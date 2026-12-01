import { useCallback, useEffect, useMemo, useState } from 'react'

import { api, setUnauthorizedHandler, tokenStore } from '../api/client'
import { AuthContext } from './context'

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStore.get())
  const [expired, setExpired] = useState(false)

  const logout = useCallback(() => {
    tokenStore.clear()
    setToken(null)
  }, [])

  // If the server ever answers 401 to an admin request, the login has expired.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenStore.clear()
      setToken(null)
      setExpired(true)
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  const login = useCallback(async (username, password) => {
    const data = await api('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    tokenStore.set(data.access_token)
    setToken(data.access_token)
    setExpired(false)
  }, [])

  const value = useMemo(
    () => ({ isAdmin: Boolean(token), login, logout, expired }),
    [token, login, logout, expired],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}