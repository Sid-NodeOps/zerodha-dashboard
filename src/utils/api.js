const BASE = ''

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(err.message || `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  getHoldings: () => request('/api/holdings'),
  postSync: () => request('/api/sync', { method: 'POST' }),
  getAnalysis: () => request('/api/analysis'),
  getAlerts: () => request('/api/alerts'),
  getHealth: () => request('/health')
}
