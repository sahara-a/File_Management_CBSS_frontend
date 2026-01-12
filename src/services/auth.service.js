import api from './api'

/**
 * Authentication Service (TOKEN / BEARER AUTH)
 *
 * Backend expectations:
 * - POST /api/auth/login  => { success, user, token }
 * - GET  /api/auth/user   => { success, user }
 * - POST /api/auth/logout => { success, message }
 */

const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials)

    // store token if provided
    if (response.data?.success && response.data?.token) {
      localStorage.setItem('auth_token', response.data.token)
      localStorage.setItem('auth_user', JSON.stringify(response.data.user || null))
    }

    return response.data
  },

  logout: async () => {
    const response = await api.post('/auth/logout')

    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')

    return response.data
  },

  // REPLACE getCurrentUser with this
  getCurrentUser: async () => {
    const response = await api.get('/auth/user')

    if (response.data?.success && response.data?.user) {
      localStorage.setItem('auth_user', JSON.stringify(response.data.user))
      return response.data.user // ✅ return the actual user object
    }

    return null
  },


   // keep this only if you will implement it in backend; otherwise it will 404 if called
  verify2FA: async (data) => {
    const response = await api.post('/auth/verify-2fa', data)
    return response.data
  },

  // ✅ 2FA endpoints (match backend routes)
  setup2FA: async (data) => {
    const response = await api.post('/auth/2fa/setup', data)
    return response.data
  },

  enable2FA: async (data) => {
    const response = await api.post('/auth/2fa/enable', data)
    return response.data
  },


  disable2FA: async () => {
    const response = await api.post('/auth/2fa/disable')
    return response.data
  },
}

export default authService

