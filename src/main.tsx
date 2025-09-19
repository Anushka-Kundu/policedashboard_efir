import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
// Debug helpers (dev only)
import { fetchSingleAlert, listenSingleAlert } from './services/firestoreAlerts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Expose debugging utilities for single alert inspection
if (import.meta.env.DEV) {
  const w = window as any
  w.__fetchSingleAlert = fetchSingleAlert
  w.__listenSingleAlert = listenSingleAlert
  console.log('[debug] __fetchSingleAlert(userId, state, alertId) and __listenSingleAlert(...) are available')
}
