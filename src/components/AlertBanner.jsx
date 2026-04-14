import React from 'react'
import { AlertTriangle, Info, CheckCircle2, X } from 'lucide-react'

const VARIANTS = {
  error: { icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.25)' },
  warning: { icon: AlertTriangle, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.25)' },
  info: { icon: Info, color: '#3b82f6', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.25)' },
  success: { icon: CheckCircle2, color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.25)' }
}

export default function AlertBanner({ message, variant = 'info', onDismiss }) {
  if (!message) return null
  const v = VARIANTS[variant] || VARIANTS.info
  const Icon = v.icon

  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '10px',
      padding: '10px 14px',
      background: v.bg,
      border: `1px solid ${v.border}`,
      borderRadius: '7px',
      fontSize: '13px',
      color: '#d1d5db'
    }}>
      <Icon size={14} color={v.color} style={{ flexShrink: 0, marginTop: '2px' }} />
      <span style={{ flex: 1, lineHeight: 1.5 }}>{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Dismiss"
          style={{
            background: 'none',
            border: 'none',
            color: '#6b7280',
            cursor: 'pointer',
            padding: '0',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <X size={13} />
        </button>
      )}
    </div>
  )
}
