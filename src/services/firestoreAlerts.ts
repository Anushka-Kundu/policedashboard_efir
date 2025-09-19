import { collectionGroup, onSnapshot, query, Timestamp, writeBatch, doc, getDoc } from 'firebase/firestore'
import { db } from './firebaseConfig'
import type { UserSafetyAlert } from '../types'

/*
  Updated structure (nested "items" subcollection):
  users/{uid}/alerts/active/items/{alertId}
  users/{uid}/alerts/past/items/{alertId}

  We now collectionGroup query on 'items' and filter only those whose path contains '/alerts/active/'.
*/

// Map a Firestore document snapshot to UserSafetyAlert
function mapAlert(snap: any): UserSafetyAlert {
  const data = snap.data() || {}
  const path: string = snap.ref.path // users/{uid}/alerts/active/items/{id}
  const segments = path.split('/')
  // Expect: [users, {uid}, alerts, active|past, items, {id}]
  if (segments.length < 6) throw new Error('Unexpected alert doc path: ' + path)
  const userId = segments[1]
  return {
    id: snap.id,
    userId,
    type: data.type || 'geofencing',
    triggeredAt: data.triggeredAt instanceof Timestamp ? data.triggeredAt.toDate() : (data.triggeredAt?.toDate?.() || new Date()),
    resolvedAt: data.resolvedAt ? (data.resolvedAt instanceof Timestamp ? data.resolvedAt.toDate() : data.resolvedAt) : null,
    location: data.location ? { latitude: data.location.latitude, longitude: data.location.longitude } : undefined,
    extra: data.extra || {},
    _path: path
  }
}

export type UnsubscribeFn = () => void

/** Listen to all active alerts across every user (with nested items subcollection). */
export function listenAllActiveAlerts(cb: (alerts: UserSafetyAlert[]) => void, onError?: (err: any) => void, opts?: { debug?: boolean }): UnsubscribeFn {
  const qAll = query(collectionGroup(db, 'items'))
  return onSnapshot(qAll, (snap) => {
    const list: UserSafetyAlert[] = []
    snap.forEach(docSnap => {
      const p = docSnap.ref.path
      // Expect: users/{uid}/alerts/active/items/{id}
      const seg = p.split('/')
      if (seg.length !== 6) return // ignore unexpected shape
      if (seg[0] !== 'users' || seg[2] !== 'alerts' || seg[4] !== 'items') return
      const state = seg[3]
      if (state !== 'active') return
      try { list.push(mapAlert(docSnap)) } catch (e) { if (opts?.debug) console.warn('Failed to map alert', e) }
    })
    list.sort((a,b) => b.triggeredAt.getTime() - a.triggeredAt.getTime())
    if (opts?.debug) console.debug('[listenAllActiveAlerts] fetched', list.length, 'alerts')
    cb(list)
  }, (err) => {
    if (opts?.debug) console.error('[listenAllActiveAlerts] error', err)
    onError?.(err)
  })
}

/** Resolve (move) an active alert to the user's past/items subcollection adding resolvedAt. */
export async function resolveUserSafetyAlert(alert: UserSafetyAlert): Promise<void> {
  // current path: users/{uid}/alerts/active/items/{alertId}
  const segments = alert._path.split('/')
  if (segments.length < 6) throw new Error('Unexpected path for alert: ' + alert._path)
  const userId = segments[1]
  const pastRef = doc(db, 'users', userId, 'alerts', 'past', 'items', alert.id)
  const activeRef = doc(db, 'users', userId, 'alerts', 'active', 'items', alert.id)

  const batch = writeBatch(db)
  batch.set(pastRef, {
    type: alert.type,
    triggeredAt: alert.triggeredAt instanceof Date ? Timestamp.fromDate(alert.triggeredAt) : alert.triggeredAt,
    resolvedAt: Timestamp.fromDate(new Date()),
    location: alert.location ? { latitude: alert.location.latitude, longitude: alert.location.longitude } : null,
    extra: alert.extra || {}
  })
  batch.delete(activeRef)
  await batch.commit()
}

/** Fetch exactly one alert by providing the userId, state (active|past) and alertId. */
export async function fetchSingleAlert(userId: string, state: 'active' | 'past', alertId: string): Promise<UserSafetyAlert | null> {
  const ref = doc(db, 'users', userId, 'alerts', state, 'items', alertId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return mapAlert(snap)
}

/** Listen to a single alert document (for debugging permission issues). */
export function listenSingleAlert(userId: string, state: 'active' | 'past', alertId: string, cb: (alert: UserSafetyAlert | null) => void, onError?: (e:any)=>void) {
  const ref = doc(db, 'users', userId, 'alerts', state, 'items', alertId)
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) { cb(null); return }
    try { cb(mapAlert(snap)) } catch (e) { console.warn('[listenSingleAlert] map failed', e); cb(null) }
  }, (err) => {
    console.error('[listenSingleAlert] error', err)
    onError?.(err)
  })
}
