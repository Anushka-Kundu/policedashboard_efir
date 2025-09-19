import { useEffect, useState, useMemo } from "react"
import {
  Search,
  Shield,
  Users,
  RefreshCw,
  X,
  AlertCircle,
  AlertTriangle,
} from "lucide-react"
import FirestoreActiveAlerts from "../components/FirestoreActiveAlerts"
import MapView from "../components/MapView"
import AlertsPanel from "../components/AlertsPanel"
import IncidentsPanel from "../components/IncidentsPanel"
import VisitorsChart from "../components/charts/VisitorCharts"
import api from "../services/api"
import type { Alert, Tourist } from "../types"
import { connectSocket, getSocket } from "../services/socket"
import EFIR from "./EFIR" // ✅ Fixed import

export default function Dashboard() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [tourists, setTourists] = useState<Tourist[]>([])
  const [query, setQuery] = useState("")
  const [onlyDistress, setOnlyDistress] = useState(false)
  const [selected, setSelected] = useState<Tourist | null>(null)
  const [loading, setLoading] = useState(true)

  // 🔹 Initial Data Fetch + Socket Setup
  useEffect(() => {
    setLoading(true)
    Promise.all([api.get("/alerts"), api.get("/tourists/recent")])
      .then(([a, t]) => {
        setAlerts(a.data || [])
        setTourists(t.data || [])
      })
      .catch((e) => console.error("Initial fetch failed:", e))
      .finally(() => setLoading(false))

    const socket = connectSocket()
    socket.on("tourist:update", (t: Tourist) => {
      setTourists((prev) => {
        const ix = prev.findIndex((p) => p.id === t.id)
        if (ix === -1) return [t, ...prev]
        const next = [...prev]
        next[ix] = t
        return next
      })
    })
    socket.on("alert:new", (a: Alert) => setAlerts((prev) => [a, ...prev]))

    return () => {
      const s = getSocket()
      s?.off("tourist:update")
      s?.off("alert:new")
    }
  }, [])

  // 🔹 Tourist Search + Filter
  const filteredTourists = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tourists.filter((t) => {
      if (onlyDistress && t.status !== "distress") return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        (t.digitalId || "").toLowerCase().includes(q) ||
        (t.country || "").toLowerCase().includes(q)
      )
    })
  }, [tourists, query, onlyDistress])

  // 🔹 Helpers
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "text-red-400 bg-red-500/10"
      case "medium":
        return "text-yellow-400 bg-yellow-500/10"
      case "low":
        return "text-blue-400 bg-blue-500/10"
      default:
        return "text-gray-400 bg-gray-500/10"
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "high":
        return AlertTriangle
      case "medium":
        return AlertCircle
      default:
        return AlertCircle
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "distress":
        return "bg-red-500"
      case "safe":
        return "bg-green-500"
      default:
        return "bg-gray-500"
    }
  }

  const avgSafetyScore =
    tourists.length > 0
      ? Math.round(
          (tourists.reduce((s, t) => s + t.safetyScore, 0) / tourists.length) *
            10
        ) / 10
      : 0

  const distressTourists = tourists.filter((t) => t.status === "distress").length

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center gap-4">
          <Shield className="text-blue-500" size={32} />
          <div>
            <h1 className="text-white text-xl font-bold">Smart Tourist Safety</h1>
            <p className="text-gray-400 text-sm">Police Command Center</p>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* 🔹 Search + Controls */}
          <div className="mb-6 flex items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="bg-gray-800 text-white pl-10 pr-4 py-3 rounded-lg w-80 border border-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="Search tourists, ID, country..."
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyDistress}
                  onChange={(e) => setOnlyDistress(e.target.checked)}
                  className="rounded border-gray-600 text-red-500 focus:ring-red-500"
                />
                <span>Only distress</span>
              </label>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="text-blue-400" size={16} />
                  <span className="text-gray-400">Total tracked:</span>
                  <span className="text-white font-medium">{tourists.length}</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="text-red-400" size={16} />
                  <span className="text-gray-400">Distress:</span>
                  <span className="text-red-400 font-medium">
                    {distressTourists}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setLoading(true)
                  api
                    .get("/tourists/recent")
                    .then((r) => setTourists(r.data || []))
                    .finally(() => setLoading(false))
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                disabled={loading}
              >
                <RefreshCw className={loading ? "animate-spin" : ""} size={16} />
                Refresh
              </button>
            </div>
          </div>

          {/* 🔹 Map Section */}
          <div className="mb-6">
            <h2 className="text-white text-xl font-bold mb-2">
              Real-Time Tourist Safety Map
            </h2>
            <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
              <MapView />
            </div>
          </div>

          {/* 🔹 EFIR Section */}
          <div className="mb-6">
            <EFIR />
          </div>

          {/* 🔹 Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
              <VisitorsChart />
            </div>

            <div className="lg:col-span-2 space-y-6">
              {/* Top Alerts */}
              <div className="p-6 bg-gray-800 rounded-lg border border-gray-700">
                <h3 className="text-white font-semibold mb-4">Top Alerts</h3>
                <div className="space-y-3 max-h-40 overflow-auto">
                  {alerts.slice(0, 6).map((alert) => {
                    const SeverityIcon = getSeverityIcon(alert.severity)
                    return (
                      <div
                        key={alert.id}
                        className="p-3 bg-gray-900/50 rounded-lg border border-gray-700/50 flex items-start gap-3"
                      >
                        <div
                          className={`flex items-center justify-center rounded-full w-9 h-9 ${getSeverityColor(
                            alert.severity
                          )}`}
                        >
                          <SeverityIcon size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-white capitalize">
                            {alert.type} · {alert.severity}
                          </div>
                          <div className="text-xs text-gray-400 truncate">
                            {alert.message}
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 flex-shrink-0">
                          {new Date(alert.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    )
                  })}
                  {alerts.length === 0 && (
                    <div className="text-sm text-gray-400 text-center py-4">
                      No active alerts
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* 🔹 Sidebar */}
        <aside className="w-96 bg-gray-800 border-l border-gray-700 p-6 space-y-6">
          <div className="bg-gray-900/50 rounded-lg border border-gray-700/50 overflow-hidden">
            <FirestoreActiveAlerts />
          </div>
          <div className="bg-gray-900/50 rounded-lg border border-gray-700/50 overflow-hidden">
            <AlertsPanel alerts={alerts} />
          </div>
          <div className="bg-gray-900/50 rounded-lg border border-gray-700/50 overflow-hidden">
            <IncidentsPanel tourists={tourists} />
          </div>
        </aside>
      </div>

      {/* 🔹 Selected Tourist Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-xl shadow-2xl border border-gray-700 w-full max-w-md">
            <div className="p-6">
              <div className="flex items-start gap-4 mb-6">
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold ${getStatusColor(
                    selected.status
                  )}`}
                >
                  {selected.name[0] || "T"}
                </div>
                <div className="flex-1">
                  <h3 className="text-white text-lg font-bold mb-1">
                    {selected.name}
                  </h3>
                  <div className="space-y-1 text-sm text-gray-400">
                    <p>ID: {selected.digitalId || "—"}</p>
                    <p>
                      Last seen:{" "}
                      {selected.lastSeenAt
                        ? new Date(selected.lastSeenAt).toLocaleString()
                        : "—"}
                    </p>
                    <p>
                      Location:{" "}
                      {selected.lat ? selected.lat.toFixed(4) : "—"},{" "}
                      {selected.lng ? selected.lng.toFixed(4) : "—"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="text-gray-400 hover:text-white transition"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🔹 Loading Overlay */}
      {loading && (
        <div className="fixed left-1/2 top-1/3 -translate-x-1/2 bg-black/60 text-white px-4 py-2 rounded-lg border border-gray-700 flex items-center gap-2 z-40">
          <RefreshCw className="animate-spin" size={16} />
          Loading…
        </div>
      )}
    </div>
  )
}
