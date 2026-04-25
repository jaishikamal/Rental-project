import { format, formatDistanceToNow, parseISO, isValid, parse } from 'date-fns'

// ── Currency ─────────────────────────────────────────────────────────────────
/**
 * Format a number as a currency string.
 * @param {number|string} amount
 * @param {string}        currency  ISO 4217 code, defaults to NPR
 */
export function formatCurrency(amount, currency = 'NPR') {
  const num = Number(amount)
  if (isNaN(num)) return '—'
  try {
    return new Intl.NumberFormat('en-NP', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num)
  } catch {
    // Fallback for unknown currency codes
    return `${currency} ${num.toLocaleString('en', { minimumFractionDigits: 2 })}`
  }
}

// ── Dates ────────────────────────────────────────────────────────────────────
function parseDate(dateStr) {
  if (!dateStr) return null
  if (dateStr instanceof Date) return isValid(dateStr) ? dateStr : null
  const d = parseISO(String(dateStr))
  return isValid(d) ? d : null
}

/**
 * Format a date string.
 * @param {string|Date} dateStr
 * @param {string}      fmt  date-fns format string
 */
export function formatDate(dateStr, fmt = 'dd MMM yyyy') {
  const d = parseDate(dateStr)
  if (!d) return '—'
  return format(d, fmt)
}

/**
 * Format a datetime string including time.
 * @param {string|Date} dateStr
 */
export function formatDateTime(dateStr) {
  const d = parseDate(dateStr)
  if (!d) return '—'
  return format(d, 'dd MMM yyyy, hh:mm a')
}

/**
 * Format a date as relative time (e.g. "3 days ago").
 * @param {string|Date} dateStr
 */
export function formatRelativeTime(dateStr) {
  const d = parseDate(dateStr)
  if (!d) return '—'
  return formatDistanceToNow(d, { addSuffix: true })
}

// ── File size ────────────────────────────────────────────────────────────────
/**
 * Human-readable file size.
 * @param {number} bytes
 */
export function formatFileSize(bytes) {
  if (bytes === 0 || bytes == null) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

// ── Status colours ───────────────────────────────────────────────────────────
/**
 * Get a Tailwind-compatible badge variant or class string for a status value.
 * Returns one of: 'default' | 'secondary' | 'destructive' | 'outline'
 * (matches shadcn Badge variants)
 *
 * @param {string} status
 * @param {'unit'|'lease'|'payment'|'maintenance'|'tenant'|'document'} type
 */
export function getStatusColor(status, type) {
  const s = String(status).toLowerCase()

  // Positive / active
  if (['active', 'available', 'paid', 'completed', 'verified', 'approved'].includes(s)) {
    return 'success'
  }
  // Warning / in-progress
  if (['pending', 'assigned', 'in_progress', 'partial', 'reserved', 'processing'].includes(s)) {
    return 'warning'
  }
  // Danger / negative
  if (['overdue', 'expired', 'terminated', 'cancelled', 'rejected', 'blacklisted', 'inactive'].includes(s)) {
    return 'destructive'
  }
  // Neutral
  if (['maintenance', 'under_maintenance'].includes(s)) {
    return 'secondary'
  }
  return 'default'
}

// ── Text ─────────────────────────────────────────────────────────────────────
/**
 * Truncate text with ellipsis.
 * @param {string} text
 * @param {number} max
 */
export function truncateText(text, max = 80) {
  if (!text) return ''
  return text.length <= max ? text : `${text.slice(0, max)}…`
}

// ── Month/Year ───────────────────────────────────────────────────────────────
/**
 * Format a "YYYY-MM" string to a readable month label.
 * @param {string} monthYear  e.g. "2025-01"
 */
export function formatMonthYear(monthYear) {
  if (!monthYear) return '—'
  try {
    const d = parse(monthYear, 'yyyy-MM', new Date())
    return isValid(d) ? format(d, 'MMMM yyyy') : monthYear
  } catch {
    return monthYear
  }
}

// ── Initials ─────────────────────────────────────────────────────────────────
/**
 * Get two-letter initials from a full name.
 * @param {string} name
 */
export function getInitials(name) {
  if (!name) return '??'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

// ── Amount in words ───────────────────────────────────────────────────────────
const ones = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
]
const tens = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
]

function wordsLessThanThousand(n) {
  if (n < 20) return ones[n]
  if (n < 100) return `${tens[Math.floor(n / 10)]}${n % 10 ? ' ' + ones[n % 10] : ''}`
  return `${ones[Math.floor(n / 100)]} Hundred${n % 100 ? ' ' + wordsLessThanThousand(n % 100) : ''}`
}

/**
 * Convert a numeric amount to English words (for receipts).
 * Supports up to billions. Returns paisa/cents as fraction.
 * @param {number|string} amount
 */
export function amountInWords(amount) {
  const num = parseFloat(amount)
  if (isNaN(num)) return 'Zero'
  if (num === 0) return 'Zero'

  const [intPart, decPart] = num.toFixed(2).split('.')
  const intNum = parseInt(intPart, 10)

  const scales = [
    [1_000_000_000, 'Billion'],
    [1_000_000,     'Million'],
    [1_000,         'Thousand'],
  ]

  let remaining = intNum
  const parts = []

  for (const [scale, name] of scales) {
    if (remaining >= scale) {
      parts.push(`${wordsLessThanThousand(Math.floor(remaining / scale))} ${name}`)
      remaining %= scale
    }
  }

  if (remaining > 0) parts.push(wordsLessThanThousand(remaining))

  let result = parts.join(' ')
  if (decPart && parseInt(decPart, 10) > 0) {
    result += ` and ${wordsLessThanThousand(parseInt(decPart, 10))} Paisa`
  }

  return result + ' Only'
}
