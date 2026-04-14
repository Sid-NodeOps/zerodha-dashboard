import React, { useState, useEffect, useCallback, useRef } from 'react'
import Header from './components/Header.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Analysis from './pages/Analysis.jsx'
import Alerts from './pages/Alerts.jsx'
import { api } from './utils/api.js'

const POLL_INTERVAL = 60_000

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [holdings, setHoldings] = useState([])
  const [analysis, setAnalysis] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loadingHoldings, setLoadingHoldings] = useState(true)
  const [loadingAnalysis, setLoadingAnalysis] = useState(true)
  const [loadingAlerts, setLoadingAlerts] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState(null)
  const [error, setError] = useState(null)

  const pollRef = useRef(null)

  const fetchHoldings = useCallback(async (quiet = false) => {
    if (!quiet) setLoadingHoldings(true)
    try {
      const res = await api.getHoldings()
      if (res.success) setHoldings(res.data)
    } catch (e) {
      console.error('fetchHoldings:', e)
      if (!quiet) setError('Failed to load holdings. Is the backend running?')
    } finally {
      if (!quiet) setLoadingHoldings(false)
    }
  }, [])

  const fetchAnalysis = useCallback(async (quiet = false) => {
    if (!quiet) setLoadingAnalysis(true)
    try {
      const res = await api.getAnalysis()
      if (res.success) setAnalysis(res.data)
    } catch (e) {
      console.error('fetchAnalysis:', e)
    } finally {
      if (!quiet) setLoadingAnalysis(false)
    }
  }, [])

  const fetchAlerts = useCallback(async (quiet = false) => {
    if (!quiet) setLoadingAlerts(true)
    try {
      const res = await api.getAlerts()
      if (res.success) setAlerts(res.data)
    } catch (e) {
      console.error('fetchAlerts:', e)
    } finally {
      if (!quiet) setLoadingAlerts(false)
    }
  }, [])

  const handleSync = useCallback(async () => {
    setSyncing(true)
    setError(null)
    try {
      const res = await api.postSync()
      if (res.success) {
        setLastSyncedAt(res.data.syncedAt)
        // Re-fetch everything after sync
        await Promise.all([
          fetchHoldings(true),
          fetchAnalysis(true),
          fetchAlerts(true)
        ])
      }
    } catch (e) {
      console.error('sync:', e)
      setError('Sync failed. Please try again.')
    } finally {
      setSyncing(false)
    }
  }, [fetchHoldings, fetchAnalysis, fetchAlerts])

  // Initial load
  useEffect(() => {
    Promise.all([fetchHoldings(), fetchAnalysis(), fetchAlerts()])
  }, [fetchHoldings, fetchAnalysis, fetchAlerts])

  // Polling
  useEffect(() => {
    pollRef.current = setInterval(() => {
      fetchHoldings(true)
      fetchAlerts(true)
    }, POLL_INTERVAL)
    return () => clearInterval(pollRef.current)
  }, [fetchHoldings, fetchAlerts])

  const dismissError = () => setError(null)

  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e' }}>
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSync={handleSync}
        syncing={syncing}
        lastSyncedAt={lastSyncedAt}
        alertCount={alerts.length}
      />

      {error && (
        <div style={{
          margin: '12px 24px 0',
          padding: '10px 16px',
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: '6px',
          color: '#ef4444',
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <span>⚠ {error}</span>
          <button
            onClick={dismissError}
            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}
            aria-label="Dismiss error"
          >×</button>
        </div>
      )}

      <main style={{ padding: '24px', maxWidth: '1600px', margin: '0 auto' }}>
        {activeTab === 'dashboard' && (
          <Dashboard
            holdings={holdings}
            loading={loadingHoldings}
            analysis={analysis}
          />
        )}
        {activeTab === 'analysis' && (
          <Analysis
            analysis={analysis}
            loading={loadingAnalysis}
          />
        )}
        {activeTab === 'alerts' && (
          <Alerts
            alerts={alerts}
            loading={loadingAlerts}
          />
        )}
      </main>
    </div>
  )
}
