import React from 'react'
import { BarChart2, Bell, Activity } from 'lucide-react'
import SyncButton from './SyncButton.jsx'
import { relativeTime } from '../utils/format.js'

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
  { id: 'analysis', label: 'Analysis', icon: Activity },
  { id: 'alerts', label: 'Alerts', icon: Bell }
]

export default function Header({ activeTab, setActiveTab, onSync, syncing, lastSyncedAt, alertCount }) {
  return (
    <header style={{
      background: '#0d1426',
      borderBottom: '1px solid #1f2937',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(8px)'
    }}>
      <div style={{
        maxWidth: '1600px',
        margin: '0 auto',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        height: '60px',
        gap: '32px'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <div style={{
            width: '32px',
            height: '32px',
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 12px rgba(59,130,246,0.4)'
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
          </div>
          <div>
            <span style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 700,
              fontSize: '18px',
              color: '#f1f5f9',
              letterSpacing: '-0.5px'
            }}>Zero<span style={{ color: '#3b82f6' }}>Track</span></span>
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '28px', background: '#1f2937', flexShrink: 0 }} />

        {/* Nav Tabs */}
        <nav style={{ display: 'flex', gap: '4px', flex: 1 }}>
          {TABS.map(tab => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '6px',
                  border: 'none',
                  background: isActive ? 'rgba(59,130,246,0.15)' : 'transparent',
                  color: isActive ? '#3b82f6' : '#9ca3af',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '13px',
                  fontWeight: isActive ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  position: 'relative',
                  outline: 'none'
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
                    e.currentTarget.style.color = '#e2e8f0'
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = '#9ca3af'
                  }
                }}
              >
                <Icon size={14} />
                {tab.label}
                {tab.id === 'alerts' && alertCount > 0 && (
                  <span style={{
                    background: '#ef4444',
                    color: 'white',
                    borderRadius: '999px',
                    fontSize: '10px',
                    fontWeight: 700,
                    padding: '1px 5px',
                    minWidth: '16px',
                    textAlign: 'center',
                    lineHeight: '14px'
                  }}>{alertCount > 99 ? '99+' : alertCount}</span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
          {lastSyncedAt && (
            <div style={{ fontSize: '11px', color: '#6b7280', textAlign: 'right', lineHeight: 1.4 }}>
              <div style={{ color: '#4b5563' }}>Last synced</div>
              <div style={{ color: '#9ca3af', fontFamily: 'JetBrains Mono, monospace' }}>
                {relativeTime(lastSyncedAt)}
              </div>
            </div>
          )}
          <SyncButton onSync={onSync} syncing={syncing} />
        </div>
      </div>

      {/* Active tab indicator */}
      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '0 24px', display: 'flex', gap: '4px' }}>
        {TABS.map(tab => (
          <div key={tab.id} style={{
            height: '2px',
            width: tab.id === activeTab ? '80px' : '0px',
            background: '#3b82f6',
            borderRadius: '1px',
            transition: 'width 0.25s ease',
            marginLeft: tab.id === 'dashboard' ? '0' : undefined
          }} />
        ))}
      </div>
    </header>
  )
}
