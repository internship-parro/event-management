export class ApiError extends Error {
  constructor(message, status = 0, fieldErrors = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export async function api(path, options = {}) {
  const { headers, ...rest } = options
  let response
  try {
    response = await fetch(path, {
      ...rest,
      headers: {
        Accept: 'application/json',
        ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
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
    const message =
      data && typeof data.detail === 'string'
        ? data.detail
        : 'Something went wrong. Please try again.'
    throw new ApiError(message, response.status, data && data.errors ? data.errors : null)
  }
  return data
}