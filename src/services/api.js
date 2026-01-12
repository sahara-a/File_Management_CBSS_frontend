import axios from 'axios'

/**
 * Axios Instance Configuration (TOKEN / BEARER AUTH)
 *
 * - No Sanctum cookie auth
 * - No /sanctum/csrf-cookie
 * - Uses Authorization: Bearer <token>
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const TIMEOUT = import.meta.env.VITE_API_TIMEOUT || 30000

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // IMPORTANT: token-based auth => no cookies
  withCredentials: false,
})

// Attach bearer token on every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response

      // 401 means token invalid/expired
      if (status === 401) {
        const url = (error.config?.url || '')

        // ✅ allow 401 responses for login flow (2FA setup / OTP required)
        if (url.includes('/auth/login')) {
          return Promise.reject(error)
        }

        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')

        if (window.location.pathname !== '/login') {
          window.location.href = '/login'
        }
      }

    } else if (error.request) {
      console.error('No response from server. Please check your connection.')
    } else {
      console.error('An error occurred:', error.message)
    }

    return Promise.reject(error)
  }
)

export default api
