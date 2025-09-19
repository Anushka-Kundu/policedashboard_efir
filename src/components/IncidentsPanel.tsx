// src/components/IncidentsPanel.tsx
import type { Tourist } from '../types'

type Props = {
  tourists: Tourist[]
  maxItems?: number
  onSelect?: (t: Tourist) => void
}

export default function IncidentsPanel({ tourists, maxItems = 6, onSelect }: Props) {
  return (
    <div className="p-4 bg-gray-800 rounded text-white h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-lg">Recent Incidents</h3>
        <div className="text-xs text-gray-400">{tourists.length} tracked</div>
      </div>

      <div className="space-y-2 overflow-auto" style={{ maxHeight: 360 }}>
        {tourists.length === 0 && <div className="text-sm text-gray-400">No recent incidents or tracked tourists</div>}

        {tourists.slice(0, maxItems).map((t) => (
          <div key={t.id} className="p-3 bg-gray-900 rounded flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${t.status === 'distress' ? 'bg-red-500' : 'bg-blue-400'}`}>
              <span className="text-white font-semibold text-sm">{(t.name && t.name[0]) || 'T'}</span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <div className="text-sm font-medium truncate">{t.name}</div>
                <div className="text-xs text-gray-400 truncate ml-1">{t.country || 'Unknown'}</div>
                <div className="ml-auto text-xs text-gray-500">{t.lastSeenAt ? new Date(t.lastSeenAt).toLocaleTimeString() : '—'}</div>
              </div>

              <div className="mt-1 flex items-center gap-3 text-xs text-gray-400">
                <div>Safety: <span className="text-white font-medium">{Math.round(t.safetyScore)}</span></div>
                <div className={`px-2 py-0.5 rounded text-xs ${t.status === 'distress' ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                  {t.status || 'ok'}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button onClick={() => onSelect?.(t)} className="text-xs px-2 py-1 rounded bg-gray-700 hover:bg-gray-600">Details</button>
              <a
                className={`text-xs px-2 py-1 rounded ${t.lat && t.lng ? 'bg-blue-600 hover:bg-blue-500' : 'bg-gray-700 cursor-not-allowed'}`}
                href={t.lat && t.lng ? `https://www.google.com/maps/search/?api=1&query=${t.lat},${t.lng}` : '#'}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => { if (!t.lat && !t.lng) e.preventDefault() }}
              >
                Map
              </a>
            </div>
          </div>
        ))}

        {tourists.length > maxItems && (
          <div className="text-center text-sm text-gray-400 py-2">Showing first {maxItems} — open Incidents page for full list</div>
        )}
      </div>
    </div>
  )
}
