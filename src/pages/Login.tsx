import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'

export default function Login() {
  const { user, login, loading, hasRole } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user && hasRole('police')) return <Navigate to="/dashboard" replace />

  async function submit(e: any) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email.trim(), password)
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-900 text-white p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-neutral-800 p-6 rounded space-y-4">
        <h1 className="text-xl font-semibold">Police Dashboard Login</h1>
        <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="Email" className="w-full px-3 py-2 rounded bg-neutral-700 outline-none" required />
        <input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="Password" className="w-full px-3 py-2 rounded bg-neutral-700 outline-none" required />
        {error && <div className="text-red-400 text-sm">{error}</div>}
        <button disabled={submitting} className="w-full py-2 rounded bg-blue-600 disabled:opacity-50">{submitting ? '...' : 'Login'}</button>
      </form>
    </div>
  )
}
