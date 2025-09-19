// src/App.tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'

function RequireAuth({ children }: { children: any }) {
  const { user, loading, hasRole, logout, claims } = useAuth()

  // Still determining initial auth state
  if (loading) return <div className="p-8 text-white">Loading auth...</div>

  // Not signed in
  if (!user) return <Navigate to="/login" replace />

  // Claims not yet loaded; show brief placeholder (prevents flicker or premature denial)
  if (!claims) return <div className="p-8 text-white">Loading privileges...</div>

  if (!hasRole('police')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-900 text-white">
        <div className="bg-neutral-800 p-8 rounded max-w-md w-full space-y-4 text-center">
          <h2 className="text-xl font-semibold text-red-400">Access denied</h2>
          <p className="text-sm text-gray-300">This account does not have police privileges.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => logout()} className="px-4 py-2 bg-red-600 rounded text-sm">Sign Out</button>
            <a href="/login" className="px-4 py-2 bg-blue-600 rounded text-sm">Login with another account</a>
          </div>
        </div>
      </div>
    )
  }
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}
