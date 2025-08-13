function authHeaders() {
  const token = localStorage.getItem('accessToken')
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}

async function parseError(res) {
  let msg
  try {
    const data = await res.json()
    if (typeof data === 'string') msg = data
    else if (data.detail) msg = data.detail
    else if (typeof data === 'object') {
      const parts = []
      for (const [k, v] of Object.entries(data)) {
        const val = Array.isArray(v) ? v.join(', ') : String(v)
        parts.push(`${k}: ${val}`)
      }
      msg = parts.join(' | ')
    }
  } catch {
    msg = res.statusText
  }
  return msg || `HTTP ${res.status}`
}

async function handle(res) {
  if (!res.ok) {
    throw new Error(await parseError(res))
  }
  if (res.status === 204) return null
  return res.json()
}

async function refreshToken() {
  const refresh = localStorage.getItem('refreshToken')
  if (!refresh) return false
  const res = await fetch('/api/auth/token/refresh/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh })
  })
  if (!res.ok) return false
  const data = await res.json()
  if (data.access) localStorage.setItem('accessToken', data.access)
  return !!data.access
}

async function request(method, path, body) {
  let res = await fetch(path, { method, headers: authHeaders(), body: body ? JSON.stringify(body) : undefined })
  if (res.status === 401) {
    const ok = await refreshToken()
    if (ok) {
      res = await fetch(path, { method, headers: authHeaders(), body: body ? JSON.stringify(body) : undefined })
    } else {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    }
  }
  return handle(res)
}

export function apiGet(path) { return request('GET', path) }
export function apiPost(path, body) { return request('POST', path, body) }

