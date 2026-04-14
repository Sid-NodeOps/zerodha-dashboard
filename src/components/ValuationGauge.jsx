import React from 'react'
import { formatNum } from '../utils/format.js'

/**
 * A horizontal bar gauge showing a stock metric vs industry range.
 * min/max define the industry range. value is the stock metric.
 * status: 'BELOW_RANGE' | 'IN_RANGE' | 'ABOVE_RANGE'
 */
export default function ValuationGauge({ label, value, min, max, status }) {
  const STATUS_COLORS = {
    BELOW_RANGE: '#3b82f6',
    IN_RANGE: '#10b981',
    ABOVE_RANGE: '#ef4444'
  }

  const STATUS_LABELS = {
    BELOW_RANGE: 'Below Range',
    IN_RANGE: 'In Range',
    ABOVE_RANGE: 'Above Range'
  }

  const color = STATUS_COLORS[status] || '#6b7280'
  const statusLabel = STATUS_LABELS[status] || status

  // Compute position percentage for the marker
  // Extend range by 20% on each side for visual breathing room
  const extend = (max - min) * 0.35 || 5
  const rangeMin = min - extend
  const rangeMax = max + extend
  const totalSpan = rangeMax - rangeMin || 1

  const markerPct = Math.max(0, Math.min(100, ((value - rangeMin) / totalSpan) * 100))
  const bandStartPct = Math.max(0, Math.min(100, ((min - rangeMin) / totalSpan) * 100))
  const bandWidthPct = Math.max(0, Math.min(100 - bandStartPct, ((max - min) / totalSpan) * 100))

  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '10px' }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '3px' }}>
            {label}
          </div>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '20px', fontWeight: 600, color: '#f1f5f9', lineHeight: 1 }}>
            {formatNum(value)}
          </div>
        </div>
        <div style={{
          padding: '3px 8px',
          background: `${color}18`,
          border: `1px solid ${color}40`,
          borderRadius: '999px',
          fontSize: '10px',
          fontWeight: 700,
          color,
          letterSpacing: '0.05em'
        }}>
          {statusLabel}
        </div>
      </div>

      {/* Track */}
      <div style={{ position: 'relative', height: '8px', background: '#1f2937', borderRadius: '4px', overflow: 'visible' }}>
        {/* Industry range band */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: `${bandStartPct}%`,
          width: `${bandWidthPct}%`,
          height: '100%',
          background: 'rgba(16,185,129,0.25)',
          borderRadius: '2px'
        }} />
        {/* Range min/max ticks */}
        <div style={{
          position: 'absolute',
          top: '-3px',
          left: `${bandStartPct}%`,
          width: '1px',
          height: '14px',
          background: '#10b981',
          opacity: 0.6
        }} />
        <div style={{
          position: 'absolute',
          top: '-3px',
          left: `${bandStartPct + bandWidthPct}%`,
          width: '1px',
          height: '14px',
          background: '#10b981',
          opacity: 0.6
        }} />

        {/* Marker dot */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: `${markerPct}%`,
          transform: 'translate(-50%, -50%)',
          width: '12px',
          height: '12px',
          background: color,
          borderRadius: '50%',
          border: '2px solid #111827',
          boxShadow: `0 0 6px ${color}80`,
          zIndex: 2
        }} />
      </div>

      {/* Labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '10px', color: '#4b5563', fontFamily: 'JetBrains Mono, monospace' }}>
        <span>{formatNum(min)} <span style={{ color: '#374151' }}>min</span></span>
        <span style={{ color: '#6b7280', textAlign: 'center' }}>Industry {label}</span>
        <span><span style={{ color: '#374151' }}>max</span> {formatNum(max)}</span>
      </div>
    </div>
  )
}
