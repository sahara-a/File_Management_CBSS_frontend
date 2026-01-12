import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function AppLayout({ children }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const { isAdmin } = useAuth()
  const canAccessMyFiles = isAdmin()

  const isActive = (path) => location.pathname === path

  const handleLogout = async () => {
    try {
      await logout()
    } finally {
      // AuthContext logout should already clear token and redirect.
      // If not, we can add navigate('/login') here later.
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r px-4 py-6 hidden md:block">
          <div className="mb-6">
            <div className="text-lg font-semibold text-gray-900">CBSS FMS</div>
            <div className="text-xs text-gray-500 mt-1">
              {user?.name ? user.name : user?.email}
            </div>
          </div>

          <nav className="space-y-2">
            <Link
              to="/"
              className={`block px-3 py-2 rounded ${
                isActive('/') ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Dashboard
            </Link>

            {canAccessMyFiles ? (
            <Link
                to="/files?mode=my"
                className={`block px-3 py-2 rounded ${
                location.pathname === '/files' && location.search.includes('mode=my')
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
            >
                My Files
            </Link>
            ) : (
            <div
                className="block px-3 py-2 rounded text-gray-400 bg-gray-50 cursor-not-allowed flex items-center justify-between"
                title="Not allowed for your role"
            >
                <span>My Files</span>
                <span className="text-sm">🔒</span>
            </div>
            )}

            <Link
              to="/files?mode=client"
              className={`block px-3 py-2 rounded ${
                location.pathname === '/files' && location.search.includes('mode=client')
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Client Files
            </Link>
          </nav>

          <div className="mt-8 pt-6 border-t">
            <button
              onClick={handleLogout}
              className="w-full px-3 py-2 rounded bg-red-50 text-red-700 hover:bg-red-100"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 px-4 md:px-8 py-6">
          {children}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t bg-white px-4 md:px-8 py-3 text-xs text-gray-500">
        © {new Date().getFullYear()} CBSS FMS. All rights reserved.
      </footer>
    </div>
  )
}
