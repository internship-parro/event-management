const TOKEN_KEY = 'admin_token'
let memoryToken = null

// The login token lives in sessionStorage, so it disappears when the tab is closed.
export const tokenStore = {
  get() {
    if (memoryToken) return memoryToken
    try {
      return sessionStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token) {
    memoryToken = token
    try {
      sessionStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* storage is blocked: the login lasts until the page is reloaded */
    }
  },
  clear() {
    memoryToken = null
    try {
      sessionStorage.removeItem(TOKEN_KEY)
    } catch {
      /* nothing to clear */
    }
  },
}

let unauthorizedHandler = null
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

export class ApiError extends Error {
  constructor(message, status = 0, fieldErrors = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export async function api(path, options = {}) {
  const { headers, auth = false, ...rest } = options
  const token = auth ? tokenStore.get() : null

  let response
  try {
    response = await fetch(path, {
      ...rest,
      headers: {
        Accept: 'application/json',
        ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    })
  } catch {
    throw new ApiError('Cannot reach the server. Please check your connection and try again.')
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    if (auth && response.status === 401 && unauthorizedHandler) unauthorizedHandler()
    const message =
      data && typeof data.detail === 'string'
        ? data.detail
        : 'Something went wrong. Please try again.'
    throw new ApiError(message, response.status, data && data.errors ? data.errors : null)
  }
  return data
}