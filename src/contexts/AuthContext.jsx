import { createContext, useContext, useState, useEffect } from 'react'
import authService from '../services/auth.service'

/**
 * Authentication Context
 * 
 * Provides authentication state and methods throughout the app.
 */

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('auth_user') || 'null')
    } catch {
      return null
    }
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Check if user is authenticated on mount
  useEffect(() => {
    checkAuth()
  }, [])

  /**
   * Check if user is authenticated
   */
  const checkAuth = async () => {
    try {
      const userData = await authService.getCurrentUser()
      setUser(userData)
    } catch (err) {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Login user
   */
  const login = async (credentials) => {
    try {
      setError(null)
      const data = await authService.login(credentials)
      setUser(data.user)
      return { success: true, user: data.user }
  } catch (err) {
    const data = err?.response?.data || {}

    const errorMessage = data.message || data.error || 'Login failed'
    setError(errorMessage)

    return {
      success: false,
      error: errorMessage,
      message: errorMessage,

      // ✅ required for forced 2FA flow
      error_code: data.error_code,
      setup_token: data.setup_token,
    }
  }

  }

  /**
   * Logout user
   */
  const logout = async () => {
    try {
      await authService.logout()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      setUser(null)
      window.location.href = '/login'
    }
  }

  /**
   * Check if user is admin
   */
  const isAdmin = () => {
    return user?.role === 'admin'
  }

  /**
   * Check if user is authenticated
   */
  const isAuthenticated = () => {
    return user !== null
  }

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    isAdmin,
    isAuthenticated,
    checkAuth,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/**
 * Custom hook to use auth context
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export default AuthContext
