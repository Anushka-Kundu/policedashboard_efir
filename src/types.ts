// src/types.ts

// Tourist basic info
export interface Tourist {
  id: string
  name: string
  nationality: string
  safetyScore: number
  lastLocation: string
  status: "active" | "missing" | "alerted" | "distress"
  lat?: number
  lng?: number
  country?: string
  digitalId?: string
  lastSeenAt?: string
}

// Alerts shown on the police dashboard
export interface Alert {
  id: string
  type: "theft" | "suspicious" | "medical" | "accident" | "lost-item"
  description: string
  message: string
  severity: "low" | "medium" | "high"
  location: {
    lat: number
    lng: number
    address?: string
  }
  time: string // ISO string
  createdAt: string // ISO string
  status: "open" | "in-progress" | "resolved"
}

// E-FIR record
export interface EfirRecord {
  id: string
  touristId: string
  incidentType: string
  description: string
  filedAt: string // ISO string
  status: "filed" | "reviewing" | "closed"
}

// Incident report
export interface Incident {
  id: string
  title: string
  category: "medical" | "accident" | "crime" | "other"
  location: string
  time: string
  status: "resolved" | "in-progress"
}

// Firestore user safety alert (active/past) stored under /users/{uid}/alerts/{active|past}/{alertId}
export interface UserSafetyAlertLocation {
  latitude: number
  longitude: number
}

export interface UserSafetyAlert {
  id: string
  userId: string // derived from parent path
  type: 'geofencing' | 'panic'
  triggeredAt: Date
  resolvedAt: Date | null
  location?: UserSafetyAlertLocation
  extra?: Record<string, any>
  // Firestore document path for quick writes/moves
  _path: string
}
