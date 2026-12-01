export async function api(path, method = 'GET', body, signal) {
  let response
  try {
    response = await fetch('/api' + path, {
      method, signal, credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Could not reach the server. Please try again.')
  }
  if (response.status === 204) return
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    throw Object.assign(new Error(result?.message ?? 'The server is unavailable. Please try again.'), { status: response.status, fields: result?.errors })
  }
  return result
}
