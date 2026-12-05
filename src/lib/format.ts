const pkr = new Intl.NumberFormat('en-PK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const pkrWhole = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })
const usdt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export const FIAT = 'PKR'

/** Price of one USDT in fiat, always two decimals. */
export function formatPrice(value: number) {
  return pkr.format(value)
}

/** A fiat total, rounded to whole rupees. */
export function formatFiat(value: number) {
  return pkrWhole.format(Math.round(value))
}

export function formatUsdt(value: number) {
  return usdt.format(value)
}

export function formatCompact(value: number) {
  return compact.format(value)
}

export function formatPercent(value: number, digits = 0) {
  return `${value.toFixed(digits)}%`
}

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
})

export function formatDate(iso: string) {
  return DATE_FORMAT.format(new Date(iso))
}

export function formatDateTime(iso: string) {
  return `${DATE_TIME_FORMAT.format(new Date(iso))} UTC`
}

export function timeAgo(iso: string, now: number = Date.now()) {
  const seconds = Math.max(
    0,
    Math.round((now - new Date(iso).getTime()) / 1000)
  )
  if (seconds < 60) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  return formatDate(iso)
}

export function initials(name: string) {
  const parts = name
    .replace(/[_\-.]+/g, ' ')
    .trim()
    .split(/\s+/)
  return (parts[0]?.[0] ?? '?').concat(parts[1]?.[0] ?? '').toUpperCase()
}

export function shortId(id: string) {
  return id.replace(/-/g, '').slice(0, 8).toUpperCase()
}
