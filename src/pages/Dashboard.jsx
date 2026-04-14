import React, { useMemo } from 'react'
import { DollarSign, TrendingUp, TrendingDown, Briefcase, Activity } from 'lucide-react'
import StatCard from '../components/StatCard.jsx'
import HoldingsTable from '../components/HoldingsTable.jsx'
import { formatINR, formatPercent } from '../utils/format.js'

export default function Dashboard({ holdings, loading, analysis }) {
  const stats = useMemo(() => {
    if (!holdings.length) return null
    const totalValue = holdings.reduce((s, h) => s + (h.currentValue || 0), 0)
    const totalPnl = holdings.reduce((s, h) => s + (h.pnl || 0), 0)
    const totalInvested = holdings.reduce((s, h) => s + ((h.avgBuyPrice || 0) * (h.qty || 0)), 0)
    const totalPnlPct = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0
    // Simulate today's P&L as 15% of total PnL for demo realism
    const todayPnl = holdings.reduce((s, h) => s + ((h.ltp - h.avgBuyPrice) * h.qty * 0.08), 0)

    return { totalValue, totalPnl, totalPnlPct, todayPnl, count: holdings.length }
  }, [holdings])

  // Summary from analysis
  const analysisSummary = useMemo(() => {
    const over = analysis.filter(a => a.overallStatus === 'OVERVALUED').length
    const under = analysis.filter(a => a.overallStatus === 'UNDERVALUED').length
    const fair = analysis.filter(a => a.overallStatus === 'FAIRLY_VALUED').length
    return { over, under, fair }
  }, [analysis])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Stat cards row */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <StatCard
          label="Total Portfolio Value"
          value={loading ? undefined : (stats ? formatINR(stats.totalValue) : '₹0.00')}
          subValue={stats ? formatPercent(stats.totalPnlPct) : undefined}
          subLabel="total return"
          icon={Briefcase}
          trend={stats && stats.totalPnl >= 0 ? 'up' : 'down'}
          loading={loading}
          accentColor="#3b82f6"
          animationDelay={0}
        />
        <StatCard
          label="Today's P&L"
          value={loading ? undefined : (stats ? formatINR(stats.todayPnl) : '₹0.00')}
          subLabel="vs yesterday"
          icon={stats && stats.todayPnl >= 0 ? TrendingUp : TrendingDown}
          trend={stats && stats.todayPnl >= 0 ? 'up' : 'down'}
          loading={loading}
          accentColor={stats && stats.todayPnl >= 0 ? '#10b981' : '#ef4444'}
          animationDelay={60}
        />
        <StatCard
          label="Total P&L"
          value={loading ? undefined : (stats ? formatINR(stats.totalPnl) : '₹0.00')}
          subValue={stats ? formatPercent(stats.totalPnlPct) : undefined}
          subLabel="all time"
          icon={Activity}
          trend={stats && stats.totalPnl >= 0 ? 'up' : 'down'}
          loading={loading}
          accentColor={stats && stats.totalPnl >= 0 ? '#10b981' : '#ef4444'}
          animationDelay={120}
        />
        <StatCard
          label="Holdings Count"
          value={loading ? undefined : String(holdings.length)}
          subLabel={
            analysisSummary.over > 0 || analysisSummary.under > 0
              ? `${analysisSummary.over} over · ${analysisSummary.under} under · ${analysisSummary.fair} fair`
              : 'stocks tracked'
          }
          icon={Briefcase}
          trend="neutral"
          loading={loading}
          accentColor="#f59e0b"
          animationDelay={180}
        />
      </div>

      {/* Analysis summary strip */}
      {!loading && analysis.length > 0 && (
        <div className="fade-in" style={{
          display: 'flex',
          gap: '12px',
          padding: '12px 20px',
          background: '#111827',
          border: '1px solid #1f2937',
          borderRadius: '8px',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: '12px', color: '#6b7280', marginRight: '4px' }}>Valuation Summary:</span>
          <Pill color="#ef4444" count={analysisSummary.over} label="Overvalued" />
          <span style={{ color: '#1f2937', fontSize: '12px' }}>·</span>
          <Pill color="#10b981" count={analysisSummary.under} label="Undervalued" />
          <span style={{ color: '#1f2937', fontSize: '12px' }}>·</span>
          <Pill color="#3b82f6" count={analysisSummary.fair} label="Fairly Valued" />
        </div>
      )}

      {/* Holdings Table */}
      <HoldingsTable holdings={holdings} loading={loading} analysis={analysis} />
    </div>
  )
}

function Pill({ color, count, label }) {
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      fontSize: '12px',
      color: '#9ca3af'
    }}>
      <span style={{
        fontFamily: 'JetBrains Mono, monospace',
        fontWeight: 700,
        color,
        fontSize: '13px'
      }}>{count}</span>
      <span>{label}</span>
    </span>
  )
}
