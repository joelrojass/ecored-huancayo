// Capa de servicios REST de EcoRed Huancayo (Node/Express + PostgreSQL/PostGIS)
const BASE = import.meta.env.VITE_API_URL || '/api'

function getAuthHeaders() {
  try {
    const token = localStorage.getItem('ecored_token')
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch {
    return {}
  }
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(options.headers || {})
    }
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/') && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ecored:unauthorized'))
    }
    const err = new Error(data.error || `Error HTTP ${res.status}`)
    err.status = res.status
    throw err
  }
  return data
}

export const api = {
  // Salud del servicio
  health: () => request('/health'),

  // Autenticación
  login: (credenciales) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(credenciales) }),
  register: (datos) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(datos) }),

  // Puntos de acopio
  getPuntos: (filtros = {}) => {
    const qs = new URLSearchParams(
      Object.entries(filtros).filter(([, v]) => v !== undefined && v !== '')
    ).toString()
    return request(`/points${qs ? `?${qs}` : ''}`)
  },
  getPunto: (id) => request(`/points/${id}`),
  crearPunto: (datos) =>
    request('/points', { method: 'POST', body: JSON.stringify(datos) }),
  actualizarEstadoPunto: (id, estado) =>
    request(`/points/${id}/status`, { method: 'PATCH', body: JSON.stringify({ estado }) }),

  // Materiales
  getMateriales: () => request('/materials'),

  // Reportes ciudadanos
  crearReporte: (datos) =>
    request('/reports', { method: 'POST', body: JSON.stringify(datos) }),
  getReportes: () => request('/admin/reports'),
  atenderReporte: (id) =>
    request(`/admin/reports/${id}`, { method: 'PATCH', body: JSON.stringify({ estado: 'atendido' }) }),

  // Entregas y reseñas
  crearEntrega: (datos) =>
    request('/deliveries', { method: 'POST', body: JSON.stringify(datos) }),
  getMisEntregas: () => request('/deliveries/mine'),
  getEntregasRed: (limit = 200) => request(`/deliveries/network?limit=${limit}`),
  crearResena: (puntoId, datos) =>
    request(`/points/${puntoId}/reviews`, { method: 'POST', body: JSON.stringify(datos) }),

  // Métricas administrativas
  getMetricasAdmin: () => request('/admin/metrics'),
  getBiAdmin: () => request('/admin/bi'),
  getEntregasAdmin: (limit = 200) => request(`/admin/deliveries?limit=${limit}`),
  getUsuariosAdmin: () => request('/admin/users'),
  actualizarRolUsuario: (id, rol) =>
    request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ rol }) })
}
