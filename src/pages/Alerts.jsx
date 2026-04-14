import React, { useState, useMemo } from 'react'
import { TrendingUp, TrendingDown, Minus, Bell, Clock, AlertTriangle } from 'lucide-react'
import { relativeTime } from '../utils/format.js'

const ALERT_TYPE_META = {
  BUY: {
    icon: TrendingUp,
    color: '#10b981',
    bg: 'rgba(16,185,129,0.06)',
    border: 'rgba(16,185,129,0.2)',
    leftBorder: '#10b981',
    badgeBg: 'rgba(16,185,129,0.15)',
    label: 'BUY'
  },
  SELL: {
    icon: TrendingDown,
    color: '#ef4444',
    bg: 'rgba(239,68,68,0.06)',
    border: 'rgba(239,68,68,0.2)',
    leftBorder: '#ef4444',
    badgeBg: 'rgba(239,68,68,0.15)',
    label: 'SELL'
  },
  HOLD: {
    icon: Minus,
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.06)',
    border: 'rgba(245,158,11,0.2)',
    leftBorder: '#f59e0b',
    badgeBg: 'rgba(245,158,11,0.15)',
    label: 'HOLD'
  }
}

const SEVERITY_COLORS = {
  HIGH: '#ef4444',
  MEDIUM: '#f59e0b',
  LOW: '#6b7280'
}

const FILTER_OPTIONS = [
  { key: 'ALL', label: 'All' },
  { key: 'BUY', label: 'BUY' },
  { key: 'SELL', label: 'SELL' },
  { key: 'HOLD', label: 'HOLD' }
]

function AlertCard({ alert, animationDelay }) {
  const meta = ALERT_TYPE_META[alert.alertType] || ALERT_TYPE_META.HOLD
  const Icon = meta.icon
  const sevColor = SEVERITY_COLORS[alert.severity] || '#6b7280'

  return (
    <div
      className="fade-in"
      style={{
        background: meta.bg,
        border: `1px solid ${meta.border}`,
        borderLeft: `3px solid ${meta.leftBorder}`,
        borderRadius: '8px',
        padding: '16px 18px',
        display: 'flex',
        gap: '14px',
        alignItems: 'flex-start',
        animationDelay: `${animationDelay}ms`,
        transition: 'box-shadow 0.2s ease'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = `0 4px 20px ${meta.leftBorder}18`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* Icon */}
      <div style={{
        width: '36px',
        height: '36px',
        background: meta.badgeBg,
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}>
        <Icon size={16} color={meta.color} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '6px', flexWrap: 'wrap' }}>
          <div>
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9', marginRight: '8px' }}>
              {alert.name}
            </span>
            <span style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '10px',
              color: '#6b7280',
              background: '#1f2937',
              padding: '2px 5px',
              borderRadius: '3px',
              letterSpacing: '0.04em'
            }}>{alert.symbol}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            {/* Severity */}
            <span style={{
              fontSize: '10px',
              fontWeight: 600,
              color: sevColor,
              background: `${sevColor}18`,
              border: `1px solid ${sevColor}40`,
              padding: '2px 6px',
              borderRadius: '3px',
              letterSpacing: '0.05em',
              fontFamily: 'JetBrains Mono, monospace'
            }}>
              {alert.severity}
            </span>
            {/* Alert type badge */}
            <span style={{
              fontSize: '11px',
              fontWeight: 700,
              color: meta.color,
              background: meta.badgeBg,
              border: `1px solid ${meta.border}`,
              padding: '3px 8px',
              borderRadius: '4px',
              letterSpacing: '0.06em',
              fontFamily: 'JetBrains Mono, monospace'
            }}>
              {meta.label}
            </span>
          </div>
        </div>

        {/* Reason */}
        <div style={{
          fontSize: '12px',
          color: '#9ca3af',
          marginBottom: '8px',
          lineHeight: 1.5,
          padding: '8px 10px',
          background: 'rgba(0,0,0,0.2)',
          borderRadius: '5px',
          borderLeft: `2px solid ${meta.leftBorder}40`
        }}>
          <AlertTriangle size={10} color={meta.color} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
          {alert.reason}
        </div>

        {/* Suggested action + time */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{
            fontSize: '12px',
            fontWeight: 500,
            color: meta.color,
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}>
            <span style={{ color: '#4b5563', fontWeight: 400 }}>Suggested:</span>
            {alert.suggestedAction}
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '10px',
            color: '#374151',
            fontFamily: 'JetBrains Mono, monospace',
            flexShrink: 0
          }}>
            <Clock size={9} color="#374151" />
            {relativeTime(alert.createdAt)}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Alerts({ alerts, loading }) {
  const [filter, setFilter] = useState('ALL')

  const counts = useMemo(() => ({
    BUY: alerts.filter(a => a.alertType === 'BUY').length,
    SELL: alerts.filter(a => a.alertType === 'SELL').length,
    HOLD: alerts.filter(a => a.alertType === 'HOLD').length,
    ALL: alerts.length
  }), [alerts])

  const filtered = useMemo(() => {
    if (filter === 'ALL') return alerts
    return alerts.filter(a => a.alertType === filter)
  }, [alerts, filter])

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {FILTER_OPTIONS.map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '32px', width: '80px', borderRadius: '6px' }} />
          ))}
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: '100px', borderRadius: '8px' }} />
        ))}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header */}
      <div className="fade-in" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bell size={16} color="#3b82f6" />
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#9ca3af' }}>
            Alert Centre
          </span>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '11px',
            color: '#6b7280',
            background: '#1f2937',
            padding: '2px 7px',
            borderRadius: '4px'
          }}>{alerts.length} total</span>
        </div>

        {/* Filter buttons */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {FILTER_OPTIONS.map(opt => {
            const isActive = filter === opt.key
            const color = opt.key === 'BUY' ? '#10b981'
              : opt.key === 'SELL' ? '#ef4444'
              : opt.key === 'HOLD' ? '#f59e0b'
              : '#9ca3af'
            return (
              <button
                key={opt.key}
                onClick={() => setFilter(opt.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  border: isActive ? `1px solid ${color}50` : '1px solid #1f2937',
                  borderRadius: '6px',
                  background: isActive ? `${color}15` : 'transparent',
                  color: isActive ? color : '#6b7280',
                  fontSize: '12px',
                  fontWeight: isActive ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  outline: 'none',
                  fontFamily: 'Inter, sans-serif'
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.borderColor = '#374151'
                    e.currentTarget.style.color = '#9ca3af'
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.borderColor = '#1f2937'
                    e.currentTarget.style.color = '#6b7280'
                  }
                }}
              >
                {opt.label}
                <span style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '10px',
                  opacity: 0.7
                }}>
                  {counts[opt.key]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Alert list */}
      {!alerts.length ? (
        <div style={{
          textAlign: 'center',
          padding: '80px 24px',
          background: '#111827',
          border: '1px solid #1f2937',
          borderRadius: '10px'
        }}>
          <Bell size={48} color="#1f2937" style={{ marginBottom: '16px' }} />
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#4b5563', marginBottom: '8px' }}>
            No alerts
          </div>
          <div style={{ fontSize: '13px', color: '#374151' }}>
            Alerts will appear here when valuations cross thresholds
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '48px 24px',
          color: '#4b5563',
          fontSize: '13px',
          background: '#111827',
          border: '1px solid #1f2937',
          borderRadius: '10px'
        }}>
          No {filter} alerts
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map((alert, idx) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              animationDelay={idx * 40}
            />
          ))}
        </div>
      )}
    </div>
  )
}
