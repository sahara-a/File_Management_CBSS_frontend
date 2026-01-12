/**
 * Dashboard Page
 * 
 * Main dashboard showing overview and quick actions.
 * TODO: Implement dashboard widgets and statistics.
 */
// ADD at top
import { useAuth } from '../contexts/AuthContext'


export default function Dashboard() {
  const { user, loading, isAdmin } = useAuth()


  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>
        
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600">
            Welcome to CBSS File Management System. Use the navigation to access files and folders.
          </p>
          
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* <a
              href="/files"
              className="block p-6 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
            >
              <h3 className="font-semibold text-gray-900 mb-2">Browse Files</h3>
              <p className="text-sm text-gray-600">View and manage your files</p>
            </a> */}
            
            {loading ? (
              <p className="text-gray-600">Loading…</p>
            ) : (
              <>
                {/* ADMIN sees both */}
                {isAdmin() ? (
                  <>
                    <a
                      href="/files?mode=my"
                      className="block p-6 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                    >
                      <h3 className="font-semibold text-gray-900 mb-2">My Files</h3>
                      <p className="text-sm text-gray-600">Upload, create folders, and manage your files</p>
                    </a>

                    <a
                      href="/files?mode=client"
                      className="block p-6 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <h3 className="font-semibold text-gray-900 mb-2">Client Files</h3>
                      <p className="text-sm text-gray-600">Browse and download client files (read-only)</p>
                    </a>
                  </>
                ) : (
                  /* NON-ADMIN sees only Client Files */
                  <a
                    href="/files?mode=client"
                    className="block p-6 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <h3 className="font-semibold text-gray-900 mb-2">Client Files</h3>
                    <p className="text-sm text-gray-600">Browse and download client files (read-only)</p>
                  </a>
                )}
              </>
            )}
            
            {/* <a
              href="/files"
              className="block p-6 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <h3 className="font-semibold text-gray-900 mb-2">Recent Files</h3>
              <p className="text-sm text-gray-600">Access recently viewed files</p>
            </a> */}
          </div>
        </div>
      </div>
    </div>
  )
}
