import React from 'react'

export default function StatCard({
  label,
  value,
  subValue,
  subLabel,
  icon: Icon,
  trend,       // 'up' | 'down' | 'neutral'
  loading,
  accentColor,
  prefix,
  animationDelay = 0
}) {
  const trendColor = trend === 'up' ? '#10b981' : trend === 'down' ? '#ef4444' : '#6b7280'
  const accent = accentColor || '#3b82f6'

  return (
    <div
      className="fade-in"
      style={{
        background: '#111827',
        border: '1px solid #1f2937',
        borderRadius: '10px',
        padding: '20px 24px',
        flex: 1,
        minWidth: 0,
        position: 'relative',
        overflow: 'hidden',
        animationDelay: `${animationDelay}ms`,
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = '#374151'
        e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.4)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = '#1f2937'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* Accent top border */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '2px',
        background: `linear-gradient(90deg, ${accent}, transparent)`
      }} />

      {/* Glow blob */}
      <div style={{
        position: 'absolute',
        top: '-20px',
        right: '-20px',
        width: '80px',
        height: '80px',
        background: `radial-gradient(circle, ${accent}22 0%, transparent 70%)`,
        pointerEvents: 'none'
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
        <span style={{
          fontSize: '11px',
          fontWeight: 600,
          color: '#6b7280',
          letterSpacing: '0.08em',
          textTransform: 'uppercase'
        }}>
          {label}
        </span>
        {Icon && (
          <div style={{
            width: '30px',
            height: '30px',
            background: `${accent}18`,
            borderRadius: '7px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Icon size={14} color={accent} />
          </div>
        )}
      </div>

      {loading ? (
        <>
          <div className="skeleton" style={{ height: '28px', width: '70%', marginBottom: '8px' }} />
          <div className="skeleton" style={{ height: '14px', width: '45%' }} />
        </>
      ) : (
        <>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '26px',
            fontWeight: 600,
            color: '#f1f5f9',
            letterSpacing: '-0.5px',
            lineHeight: 1.1,
            marginBottom: '6px'
          }}>
            {value ?? '—'}
          </div>
          {(subValue !== undefined || subLabel) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {subValue !== undefined && (
                <span style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: trendColor
                }}>
                  {subValue}
                </span>
              )}
              {subLabel && (
                <span style={{ fontSize: '11px', color: '#4b5563' }}>{subLabel}</span>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
