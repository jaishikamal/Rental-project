import axios from 'axios'
import toast from 'react-hot-toast'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8089/api',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

// ── Request interceptor ──────────────────────────────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('rental_pms_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// ── Response interceptor ─────────────────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => {
    const body = response.data
    // Auto-unwrap the standard API envelope: { success, message, data, errors, pagination? }
    if (body && typeof body === 'object' && body.success !== undefined && 'data' in body) {
      if (body.pagination) {
        // Paginated response → normalize snake_case keys to camelCase
        const p = body.pagination
        response.data = {
          data: body.data,
          meta: {
            currentPage: p.current_page ?? p.currentPage ?? 1,
            lastPage:    p.last_page    ?? p.lastPage    ?? 1,
            perPage:     p.per_page     ?? p.perPage     ?? 15,
            total:       p.total        ?? 0,
            from:        p.from         ?? null,
            to:          p.to           ?? null,
          },
        }
      } else {
        // Non-paginated → promote the data field directly
        response.data = body.data
      }
    }
    return response
  },
  (error) => {
    if (!error.response) {
      // Network / CORS / timeout
      toast.error('Network error. Check your connection.')
      return Promise.reject(error)
    }

    const { status, data } = error.response

    if (status === 401) {
      localStorage.clear()
      window.dispatchEvent(new Event('auth:logout'))
      window.location.href = '/login'
      return Promise.reject(error)
    }

    if (status === 403) {
      window.location.href = '/unauthorized'
      return Promise.reject(error)
    }

    if (status === 422) {
      // Validation errors — consumer handles these
      return Promise.reject({
        errors: data.errors ?? {},
        message: data.message ?? 'Validation failed.',
      })
    }

    if (status >= 500) {
      toast.error('Server error. Please try again.')
      return Promise.reject(error)
    }

    return Promise.reject(error)
  },
)

export default apiClient

/**
 * Download a file from a URL and trigger a browser download.
 * @param {string} url      - API endpoint path
 * @param {string} filename - Suggested file name
 */
export async function downloadFile(url, filename) {
  const response = await apiClient.get(url, { responseType: 'blob' })
  const blob = new Blob([response.data])
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(link.href)
}
