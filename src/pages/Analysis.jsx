import React, { useState, useMemo } from 'react'
import { Activity, BarChart2 } from 'lucide-react'
import AnalysisPanel from '../components/AnalysisPanel.jsx'

const FILTER_OPTIONS = [
  { key: 'ALL', label: 'All' },
  { key: 'OVERVALUED', label: 'Overvalued' },
  { key: 'UNDERVALUED', label: 'Undervalued' },
  { key: 'FAIRLY_VALUED', label: 'Fairly Valued' }
]

export default function Analysis({ analysis, loading }) {
  const [filter, setFilter] = useState('ALL')

  const summary = useMemo(() => {
    const over = analysis.filter(a => a.overallStatus === 'OVERVALUED').length
    const under = analysis.filter(a => a.overallStatus === 'UNDERVALUED').length
    const fair = analysis.filter(a => a.overallStatus === 'FAIRLY_VALUED').length
    return { over, under, fair, total: analysis.length }
  }, [analysis])

  const filtered = useMemo(() => {
    if (filter === 'ALL') return analysis
    return analysis.filter(a => a.overallStatus === filter)
  }, [analysis, filter])

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' }}>
          {FILTER_OPTIONS.map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '32px', width: '100px', borderRadius: '6px' }} />
          ))}
        </div>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: '160px', borderRadius: '10px' }} />
        ))}
      </div>
    )
  }

  if (!analysis.length) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '80px 24px',
        background: '#111827',
        border: '1px solid #1f2937',
        borderRadius: '10px'
      }}>
        <BarChart2 size={48} color="#1f2937" style={{ marginBottom: '16px' }} />
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#4b5563', marginBottom: '8px' }}>
          No analysis data
        </div>
        <div style={{ fontSize: '13px', color: '#374151' }}>
          Sync your portfolio to run valuation analysis
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Summary header */}
      <div className="fade-in" style={{
        background: '#111827',
        border: '1px solid #1f2937',
        borderRadius: '10px',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '24px',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={16} color="#3b82f6" />
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#9ca3af' }}>Valuation Analysis</span>
        </div>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <SummaryItem count={summary.over} label="Overvalued" color="#ef4444" />
          <SummaryItem count={summary.under} label="Undervalued" color="#10b981" />
          <SummaryItem count={summary.fair} label="Fairly Valued" color="#3b82f6" />
          <SummaryItem count={summary.total} label="Total Analysed" color="#9ca3af" />
        </div>
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {FILTER_OPTIONS.map(opt => {
          const isActive = filter === opt.key
          const color = opt.key === 'OVERVALUED' ? '#ef4444'
            : opt.key === 'UNDERVALUED' ? '#10b981'
            : opt.key === 'FAIRLY_VALUED' ? '#3b82f6'
            : '#9ca3af'
          return (
            <button
              key={opt.key}
              onClick={() => setFilter(opt.key)}
              style={{
                padding: '6px 14px',
                border: isActive ? `1px solid ${color}60` : '1px solid #1f2937',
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
              {opt.key !== 'ALL' && (
                <span style={{
                  marginLeft: '6px',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '10px',
                  opacity: 0.7
                }}>
                  {opt.key === 'OVERVALUED' ? summary.over
                    : opt.key === 'UNDERVALUED' ? summary.under
                    : summary.fair}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '48px 24px',
          color: '#4b5563',
          fontSize: '13px',
          background: '#111827',
          border: '1px solid #1f2937',
          borderRadius: '10px'
        }}>
          No holdings match this filter
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(440px, 1fr))',
          gap: '16px'
        }}>
          {filtered.map((item, idx) => (
            <AnalysisPanel
              key={item.holdingId}
              item={item}
              animationDelay={idx * 40}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function SummaryItem({ count, label, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <span style={{
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '16px',
        fontWeight: 700,
        color
      }}>{count}</span>
      <span style={{ fontSize: '12px', color: '#6b7280' }}>{label}</span>
    </div>
  )
}
