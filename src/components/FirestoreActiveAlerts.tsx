import { useEffect, useState, useCallback } from 'react'
import { listenAllActiveAlerts, resolveUserSafetyAlert } from '../services/firestoreAlerts'
import type { UserSafetyAlert } from '../types'

export default function FirestoreActiveAlerts(){
  const [alerts, setAlerts] = useState<UserSafetyAlert[]>([])
  const [resolving, setResolving] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [firstSnapshot, setFirstSnapshot] = useState(false)

  useEffect(() => {
    const unsub = listenAllActiveAlerts((list) => {
      setAlerts(list)
      setFirstSnapshot(true)
      setLoading(false)
    }, (err: any) => {
      const code = err?.code ? ` [${err.code}]` : ''
      setError((err?.message || 'Failed to load alerts (permission?)') + code)
      setLoading(false)
    }, { debug: true })
    return () => unsub()
  }, [])

  const resolve = useCallback(async (a: UserSafetyAlert) => {
    if (!confirm('Mark this alert resolved?')) return
    try {
      setResolving(a.id)
      await resolveUserSafetyAlert(a)
    } catch (e: any) {
      setError(e.message || 'Failed to resolve')
      setTimeout(()=> setError(null), 4000)
    } finally {
      setResolving(null)
    }
  }, [])

  return (
    <div className="panel rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Realtime User Safety Alerts (Firestore)</h2>
        <div className="text-xs muted">Active: {alerts.length}</div>
      </div>
      {error && <div className="text-sm text-red-400 mb-3">{error}</div>}
      <div className="overflow-auto" style={{ maxHeight: 300 }}>
        <table className="w-full text-sm">
          <thead className="text-xs uppercase text-gray-400 text-left">
            <tr className="border-b border-white/5">
              <th className="py-2 pr-4">Type</th>
              <th className="py-2 pr-4">User</th>
              <th className="py-2 pr-4">Triggered</th>
              <th className="py-2 pr-4">Location</th>
              <th className="py-2 pr-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map(a => (
              <tr key={a._path} className="border-b border-white/5 hover:bg-white/5">
                <td className="py-2 pr-4 font-medium">
                  <span className={`px-2 py-1 rounded text-xs ${a.type === 'panic' ? 'bg-red-600' : 'bg-blue-600'}`}>{a.type}</span>
                </td>
                <td className="py-2 pr-4">{a.userId}</td>
                <td className="py-2 pr-4 whitespace-nowrap">{a.triggeredAt.toLocaleString()}</td>
                <td className="py-2 pr-4">
                  {a.location ? (
                    <a className="text-blue-400 hover:underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${a.location.latitude},${a.location.longitude}`}>{a.location.latitude.toFixed(3)},{a.location.longitude.toFixed(3)}</a>
                  ) : <span className="text-gray-500 text-xs">n/a</span>}
                </td>
                <td className="py-2 pr-4 text-right">
                  <button disabled={resolving === a.id} onClick={()=> resolve(a)} className="px-2 py-1 rounded bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-xs">{resolving === a.id ? '...' : 'Mark Resolved'}</button>
                </td>
              </tr>
            ))}
            {loading && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-400 text-sm">Loading alerts…</td>
              </tr>
            )}
            {!loading && firstSnapshot && alerts.length === 0 && !error && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-500 text-sm">
                  No active alerts found.
                  <div className="mt-2 text-xs text-gray-500 space-y-1">
                    <div>Check: user has police claim.</div>
                    <div>Path shape: users/&lt;uid&gt;/alerts/active/items/&lt;id&gt;</div>
                    <div>Rules allow read via isPolice() or ownership.</div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-2 text-xs muted">Listening to collectionGroup("items") filtering state=active.</div>
    </div>
  )
}
