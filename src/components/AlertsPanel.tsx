// src/components/AlertsPanel.tsx
import type { Alert } from '../types'

type Props = {
  alerts: Alert[]
  onAcknowledge?: (id: string) => void
  maxItems?: number
}

export default function AlertsPanel({ alerts, onAcknowledge, maxItems = 8 }: Props) {
  return (
    <div className="p-4 bg-gray-800 rounded text-white h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-lg">Active Alerts</h3>
        <div className="text-xs text-gray-400">{alerts.length} total</div>
      </div>

      <div className="space-y-2 overflow-auto" style={{ maxHeight: 360 }}>
        {alerts.length === 0 && (
          <div className="text-sm text-gray-400">No active alerts</div>
        )}

        {alerts.slice(0, maxItems).map((a) => (
          <div key={a.id} className="p-3 bg-gray-900 rounded flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded flex items-center justify-center ${
                a.severity === 'high' ? 'bg-red-600' : a.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-600'
              }`}
            >
              <span className="text-white font-bold text-sm">
                {a.severity === 'high' ? 'H' : a.severity === 'medium' ? 'M' : 'L'}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <div className="text-sm font-medium truncate">{a.type}</div>
                <div className="text-xs text-gray-400 truncate">{a.message}</div>
              </div>

              <div className="mt-1 flex items-center gap-2 text-xs text-gray-400">
                <div>{new Date(a.createdAt).toLocaleString()}</div>
                {a.location && (
                  <div className="inline-flex items-center gap-1">
                    <svg className="w-3 h-3 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 11.5a2 2 0 100-4 2 2 0 000 4z"></path><path d="M21 12c0 5-9 9-9 9s-9-4-9-9a9 9 0 1118 0z"></path></svg>
                    <span>{a.location.lat.toFixed(3)},{a.location.lng.toFixed(3)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                onClick={() => onAcknowledge?.(a.id)}
                className="text-xs px-2 py-1 rounded bg-gray-700 hover:bg-gray-600"
              >
                Acknowledge
              </button>

              <a
                href={a.location ? `https://www.google.com/maps/search/?api=1&query=${a.location.lat},${a.location.lng}` : '#'}
                target="_blank"
                rel="noreferrer"
                className={`text-xs px-2 py-1 rounded ${a.location ? 'bg-blue-600 hover:bg-blue-500' : 'bg-gray-700 cursor-not-allowed'}`}
                onClick={(e) => { if (!a.location) e.preventDefault() }}
              >
                Map
              </a>
            </div>
          </div>
        ))}

        {alerts.length > maxItems && (
          <div className="text-center text-sm text-gray-400 py-2">Showing first {maxItems} — open Alerts page for full list</div>
        )}
      </div>
    </div>
  )
}
