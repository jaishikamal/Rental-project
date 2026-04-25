import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

// ── Status → colour class map ─────────────────────────────────────────────────
const STATUS_MAP = {
  // Green
  active:      'bg-green-100 text-green-700 border-green-200',
  paid:        'bg-green-100 text-green-700 border-green-200',
  completed:   'bg-green-100 text-green-700 border-green-200',
  available:   'bg-green-100 text-green-700 border-green-200',
  verified:    'bg-green-100 text-green-700 border-green-200',
  refunded:    'bg-green-100 text-green-700 border-green-200',
  // Blue
  pending:     'bg-blue-100 text-blue-700 border-blue-200',
  reserved:    'bg-blue-100 text-blue-700 border-blue-200',
  assigned:    'bg-blue-100 text-blue-700 border-blue-200',
  // Red
  overdue:     'bg-red-100 text-red-700 border-red-200',
  urgent:      'bg-red-100 text-red-700 border-red-200',
  blacklisted: 'bg-red-100 text-red-700 border-red-200',
  rejected:    'bg-red-100 text-red-700 border-red-200',
  // Orange
  in_progress: 'bg-orange-100 text-orange-700 border-orange-200',
  partial:     'bg-orange-100 text-orange-700 border-orange-200',
  // Slate
  expired:     'bg-slate-100 text-slate-600 border-slate-200',
  terminated:  'bg-slate-100 text-slate-600 border-slate-200',
  cancelled:   'bg-slate-100 text-slate-600 border-slate-200',
  inactive:    'bg-slate-100 text-slate-600 border-slate-200',
  // Purple
  occupied:    'bg-purple-100 text-purple-700 border-purple-200',
  // Amber
  maintenance: 'bg-amber-100 text-amber-700 border-amber-200',
}

function formatLabel(status) {
  if (!status) return '—'
  return String(status)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

/**
 * StatusBadge
 * @param {string} status  - any status string from the system
 * @param {string} [type]  - optional context hint (reserved for future use)
 */
export default function StatusBadge({ status, type }) {
  const key = status?.toLowerCase?.() ?? ''
  const colorClass = STATUS_MAP[key] ?? 'bg-slate-100 text-slate-600 border-slate-200'

  return (
    <Badge
      variant="outline"
      className={cn('capitalize font-medium text-xs whitespace-nowrap', colorClass)}
    >
      {formatLabel(status)}
    </Badge>
  )
}
