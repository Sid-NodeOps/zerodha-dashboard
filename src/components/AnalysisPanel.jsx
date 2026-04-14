import React from 'react'
import ValuationGauge from './ValuationGauge.jsx'
import { relativeTime } from '../utils/format.js'
import { Activity, Clock } from 'lucide-react'

const STATUS_META = {
  UNDERVALUED: { color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.25)', label: 'UNDERVALUED' },
  FAIRLY_VALUED: { color: '#3b82f6', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.25)', label: 'FAIRLY VALUED' },
  OVERVALUED: { color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.25)', label: 'OVERVALUED' }
}

export default function AnalysisPanel({ item, animationDelay = 0 }) {
  const meta = STATUS_META[item.overallStatus] || STATUS_META.FAIRLY_VALUED

  return (
    <div
      className="fade-in"
      style={{
        background: '#111827',
        border: `1px solid ${meta.border}`,
        borderRadius: '10px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
        animationDelay: `${animationDelay}ms`,
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = `0 4px 24px ${meta.color}18`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9' }}>{item.name}</span>
            <span style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '10px',
              color: '#6b7280',
              background: '#1f2937',
              padding: '2px 6px',
              borderRadius: '3px',
              letterSpacing: '0.05em'
            }}>{item.symbol}</span>
          </div>
          <div style={{ marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Activity size={11} color="#4b5563" />
            <span style={{ fontSize: '11px', color: '#6b7280' }}>{item.industry}</span>
          </div>
        </div>
        <div style={{
          flexShrink: 0,
          padding: '4px 10px',
          background: meta.bg,
          border: `1px solid ${meta.border}`,
          borderRadius: '5px',
          fontSize: '10px',
          fontWeight: 700,
          color: meta.color,
          fontFamily: 'JetBrains Mono, monospace',
          letterSpacing: '0.07em'
        }}>
          {meta.label}
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: '1px', background: '#1f2937' }} />

      {/* Gauges row */}
      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
        <ValuationGauge
          label="P/E"
          value={item.pe}
          min={item.industryPeMin}
          max={item.industryPeMax}
          status={item.peStatus}
        />
        <div style={{ width: '1px', background: '#1f2937', alignSelf: 'stretch', flexShrink: 0 }} />
        <ValuationGauge
          label="P/B"
          value={item.pb}
          min={item.industryPbMin}
          max={item.industryPbMax}
          status={item.pbStatus}
        />
      </div>

      {/* Analysis timestamp */}
      {item.analysedAt && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', paddingTop: '2px' }}>
          <Clock size={10} color="#374151" />
          <span style={{ fontSize: '10px', color: '#374151', fontFamily: 'JetBrains Mono, monospace' }}>
            Analysed {relativeTime(item.analysedAt)}
          </span>
        </div>
      )}
    </div>
  )
}
