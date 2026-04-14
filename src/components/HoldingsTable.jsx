import React, { useState } from 'react'
import { ArrowUp, ArrowDown, ArrowUpDown, TrendingUp } from 'lucide-react'
import { formatINR, formatPercent, formatQty, formatNum } from '../utils/format.js'

const VALUATION_STYLES = {
  UNDERVALUED: { label: 'UNDERVALUED', color: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)' },
  FAIRLY_VALUED: { label: 'FAIRLY VALUED', color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.3)' },
  OVERVALUED: { label: 'OVERVALUED', color: '#ef4444', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)' }
}

function ValuationBadge({ status }) {
  const style = VALUATION_STYLES[status] || VALUATION_STYLES.FAIRLY_VALUED
  return (
    <span style={{
      padding: '3px 8px',
      background: style.bg,
      border: `1px solid ${style.border}`,
      borderRadius: '4px',
      fontSize: '10px',
      fontWeight: 700,
      color: style.color,
      letterSpacing: '0.06em',
      whiteSpace: 'nowrap',
      fontFamily: 'JetBrains Mono, monospace'
    }}>
      {style.label}
    </span>
  )
}

function SortIcon({ col, sortCol, sortDir }) {
  if (sortCol !== col) return <ArrowUpDown size={11} color="#374151" />
  return sortDir === 'asc'
    ? <ArrowUp size={11} color="#3b82f6" />
    : <ArrowDown size={11} color="#3b82f6" />
}

const COLUMNS = [
  { key: 'name', label: 'Stock', sortable: true, width: '220px' },
  { key: 'industry', label: 'Industry', sortable: true, width: '140px' },
  { key: 'qty', label: 'Qty', sortable: true, align: 'right', width: '70px' },
  { key: 'avgBuyPrice', label: 'Avg Buy', sortable: true, align: 'right', width: '110px' },
  { key: 'ltp', label: 'LTP', sortable: true, align: 'right', width: '110px' },
  { key: 'currentValue', label: 'Value', sortable: true, align: 'right', width: '130px' },
  { key: 'pnl', label: 'P&L', sortable: true, align: 'right', width: '120px' },
  { key: 'pnlPercent', label: 'P&L%', sortable: true, align: 'right', width: '90px' },
  { key: 'valuationStatus', label: 'Valuation', sortable: false, width: '130px' }
]

export default function HoldingsTable({ holdings, loading }) {
  const [sortCol, setSortCol] = useState('currentValue')
  const [sortDir, setSortDir] = useState('desc')
  const [search, setSearch] = useState('')
  const [hoveredRow, setHoveredRow] = useState(null)

  const handleSort = col => {
    if (sortCol === col) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortCol(col)
      setSortDir('desc')
    }
  }

  const filtered = holdings
    .filter(h => {
      const q = search.toLowerCase()
      return !q || h.name?.toLowerCase().includes(q) || h.symbol?.toLowerCase().includes(q) || h.industry?.toLowerCase().includes(q)
    })
    .sort((a, b) => {
      const va = a[sortCol]
      const vb = b[sortCol]
      if (typeof va === 'string') {
        return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      }
      return sortDir === 'asc' ? (va - vb) : (vb - va)
    })

  if (loading) {
    return (
      <div style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '10px', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #1f2937', display: 'flex', justifyContent: 'space-between' }}>
          <div className="skeleton" style={{ height: '20px', width: '160px' }} />
          <div className="skeleton" style={{ height: '32px', width: '200px' }} />
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid #1a2235', display: 'flex', gap: '16px' }}>
            {[220, 140, 70, 110, 110, 130, 120, 90, 130].map((w, j) => (
              <div key={j} className="skeleton" style={{ height: '16px', width: `${w}px`, flexShrink: 0 }} />
            ))}
          </div>
        ))}
      </div>
    )
  }

  if (!holdings.length) {
    return (
      <div style={{
        background: '#111827',
        border: '1px solid #1f2937',
        borderRadius: '10px',
        padding: '80px 24px',
        textAlign: 'center'
      }}>
        <TrendingUp size={48} color="#1f2937" style={{ marginBottom: '16px' }} />
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#4b5563', marginBottom: '8px' }}>No holdings found</div>
        <div style={{ fontSize: '13px', color: '#374151' }}>Click "Sync from Zerodha" to import your portfolio</div>
      </div>
    )
  }

  return (
    <div style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '10px', overflow: 'hidden' }}>
      {/* Table header bar */}
      <div style={{
        padding: '14px 20px',
        borderBottom: '1px solid #1f2937',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        flexWrap: 'wrap'
      }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#9ca3af' }}>
          Holdings
          <span style={{
            marginLeft: '8px',
            padding: '2px 7px',
            background: '#1f2937',
            borderRadius: '4px',
            fontSize: '11px',
            fontFamily: 'JetBrains Mono, monospace',
            color: '#6b7280'
          }}>{filtered.length}</span>
        </div>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search stocks, symbol, industry…"
          aria-label="Search holdings"
          style={{
            background: '#0d1426',
            border: '1px solid #1f2937',
            borderRadius: '6px',
            padding: '6px 12px',
            fontSize: '12px',
            color: '#e2e8f0',
            outline: 'none',
            width: '220px',
            fontFamily: 'Inter, sans-serif',
            transition: 'border-color 0.15s'
          }}
          onFocus={e => e.target.style.borderColor = '#3b82f6'}
          onBlur={e => e.target.style.borderColor = '#1f2937'}
        />
      </div>

      {/* Scrollable table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          minWidth: '960px'
        }}>
          <thead>
            <tr style={{ background: '#0d1426' }}>
              {COLUMNS.map(col => (
                <th
                  key={col.key}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                  style={{
                    padding: '10px 16px',
                    textAlign: col.align || 'left',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: sortCol === col.key ? '#3b82f6' : '#4b5563',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    cursor: col.sortable ? 'pointer' : 'default',
                    userSelect: 'none',
                    whiteSpace: 'nowrap',
                    borderBottom: '1px solid #1f2937'
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    {col.label}
                    {col.sortable && <SortIcon col={col.key} sortCol={sortCol} sortDir={sortDir} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((h, idx) => {
              const pnlPositive = h.pnl >= 0
              const isHovered = hoveredRow === h.id
              return (
                <tr
                  key={h.id}
                  className="fade-in"
                  style={{
                    background: isHovered ? 'rgba(59,130,246,0.04)' : (idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'),
                    borderBottom: '1px solid #1a2235',
                    transition: 'background 0.1s ease',
                    animationDelay: `${idx * 30}ms`
                  }}
                  onMouseEnter={() => setHoveredRow(h.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  {/* Name + Symbol */}
                  <td style={{ padding: '12px 16px', maxWidth: '220px' }}>
                    <div style={{ fontWeight: 600, color: '#f1f5f9', fontSize: '13px', marginBottom: '2px' }}>
                      {h.name}
                    </div>
                    <div style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: '10px',
                      color: '#6b7280',
                      letterSpacing: '0.05em'
                    }}>
                      {h.symbol}
                    </div>
                  </td>

                  {/* Industry */}
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      fontSize: '11px',
                      color: '#9ca3af',
                      background: '#1f2937',
                      padding: '2px 7px',
                      borderRadius: '3px'
                    }}>{h.industry}</span>
                  </td>

                  {/* Qty */}
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <span className="mono" style={{ fontSize: '13px', color: '#d1d5db' }}>
                      {formatQty(h.qty)}
                    </span>
                  </td>

                  {/* Avg Buy Price */}
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <span className="mono" style={{ fontSize: '13px', color: '#9ca3af' }}>
                      {formatINR(h.avgBuyPrice)}
                    </span>
                  </td>

                  {/* LTP */}
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <span className="mono" style={{ fontSize: '13px', fontWeight: 600, color: '#f1f5f9' }}>
                      {formatINR(h.ltp)}
                    </span>
                  </td>

                  {/* Current Value */}
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <span className="mono" style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>
                      {formatINR(h.currentValue)}
                    </span>
                  </td>

                  {/* P&L */}
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <span className="mono" style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: pnlPositive ? '#10b981' : '#ef4444'
                    }}>
                      {pnlPositive ? '+' : ''}{formatINR(h.pnl)}
                    </span>
                  </td>

                  {/* P&L% */}
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <span className="mono" style={{
                      fontSize: '12px',
                      fontWeight: 600,
                      color: pnlPositive ? '#10b981' : '#ef4444',
                      background: pnlPositive ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                      padding: '2px 6px',
                      borderRadius: '3px'
                    }}>
                      {formatPercent(h.pnlPercent)}
                    </span>
                  </td>

                  {/* Valuation Badge */}
                  <td style={{ padding: '12px 16px' }}>
                    <ValuationBadge status={h.valuationStatus} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
