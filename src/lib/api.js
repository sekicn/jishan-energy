export async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.message || '连接失败，请稍后重试')
  return payload
}

export const chargerApi = {
  get: () => api('/api/charger'),
  demoState: (state) => api('/api/charger/demo-state', { method: 'POST', body: JSON.stringify({ state }) }),
  control: (action) => api('/api/charger/control', { method: 'POST', body: JSON.stringify({ action }) }),
  limit: (limit) => api('/api/charger/charge-limit', { method: 'PUT', body: JSON.stringify({ limit }) }),
  schedule: (schedule) => api('/api/charger/schedule', { method: 'PUT', body: JSON.stringify({ schedule }) }),
  history: (range) => api(`/api/charging/history?range=${range}`)
}
