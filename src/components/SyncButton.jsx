import React from 'react'
import { RefreshCw } from 'lucide-react'

export default function SyncButton({ onSync, syncing }) {
  return (
    <button
      onClick={onSync}
      disabled={syncing}
      aria-label={syncing ? 'Syncing portfolio…' : 'Sync from Zerodha'}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        padding: '7px 14px',
        background: syncing
          ? 'rgba(59,130,246,0.1)'
          : 'linear-gradient(135deg, #3b82f6, #2563eb)',
        border: syncing ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent',
        borderRadius: '6px',
        color: syncing ? '#3b82f6' : '#ffffff',
        fontFamily: 'Inter, sans-serif',
        fontSize: '12px',
        fontWeight: 600,
        cursor: syncing ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s ease',
        boxShadow: syncing ? 'none' : '0 2px 8px rgba(59,130,246,0.35)',
        whiteSpace: 'nowrap',
        opacity: syncing ? 0.85 : 1
      }}
      onMouseEnter={e => {
        if (!syncing) {
          e.currentTarget.style.boxShadow = '0 4px 16px rgba(59,130,246,0.5)'
          e.currentTarget.style.transform = 'translateY(-1px)'
        }
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = syncing ? 'none' : '0 2px 8px rgba(59,130,246,0.35)'
        e.currentTarget.style.transform = 'none'
      }}
    >
      <RefreshCw
        size={13}
        style={{
          animation: syncing ? 'spin 0.8s linear infinite' : 'none',
          flexShrink: 0
        }}
      />
      <span>{syncing ? 'Syncing…' : 'Sync from Zerodha'}</span>
    </button>
  )
}
