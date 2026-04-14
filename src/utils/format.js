/**
 * Format a number as Indian Rupee currency
 */
export function formatINR(value) {
  if (value === null || value === undefined || isNaN(value)) return '—'
  return '₹' + Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

/**
 * Format a percentage with sign prefix and 2 decimal places
 */
export function formatPercent(value) {
  if (value === null || value === undefined || isNaN(value)) return '—'
  const num = Number(value)
  const sign = num > 0 ? '+' : ''
  return `${sign}${num.toFixed(2)}%`
}

/**
 * Format a plain number (P/E, P/B etc.) to 2 decimal places
 */
export function formatNum(value, decimals = 2) {
  if (value === null || value === undefined || isNaN(value)) return '—'
  return Number(value).toFixed(decimals)
}

/**
 * Format a quantity (no decimals, Indian locale)
 */
export function formatQty(value) {
  if (value === null || value === undefined || isNaN(value)) return '—'
  return Number(value).toLocaleString('en-IN')
}

/**
 * Relative time string
 */
export function relativeTime(iso) {
  if (!iso) return 'never'
  const diff = Date.now() - new Date(iso).getTime()
  const secs = Math.floor(diff / 1000)
  if (secs < 5) return 'just now'
  if (secs < 60) return `${secs}s ago`
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return new Date(iso).toLocaleDateString('en-IN')
}

/**
 * Absolute formatted time
 */
export function formatTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}
