import { differenceInDays, parseISO, format, isAfter } from 'date-fns'

function parseDate(d) {
  if (!d) return null
  if (typeof d === 'string') return parseISO(d)
  return d
}

/**
 * LeaseCountdown
 *
 * Renders a circular SVG progress ring showing days remaining on a lease.
 *
 * Props:
 *   startDate — lease start date (ISO string or Date)
 *   endDate   — lease end date  (ISO string or Date)
 *   status    — lease status string (expired / terminated → shows empty ring)
 */
export default function LeaseCountdown({ startDate, endDate, status }) {
  const end   = parseDate(endDate)
  const start = parseDate(startDate)
  const today = new Date()

  const isExpired =
    status === 'expired' ||
    status === 'terminated' ||
    (end && !isAfter(end, today))

  const daysLeft = end ? differenceInDays(end, today) : 0

  // ── Ring geometry ───────────────────────────────────────────────────────────
  const r           = 36
  const circumference = 2 * Math.PI * r

  let strokeColor = '#22c55e' // green
  let progress    = 1

  if (isExpired) {
    strokeColor = '#94a3b8' // slate
    progress    = 0
  } else if (end && start) {
    const totalDays  = differenceInDays(end, start) || 1
    const remaining  = Math.max(0, daysLeft)
    progress = remaining / totalDays

    if (daysLeft < 30)      strokeColor = '#ef4444' // red
    else if (daysLeft < 90) strokeColor = '#f59e0b' // amber
    else                    strokeColor = '#22c55e' // green
  }

  const dashOffset = circumference * (1 - Math.min(progress, 1))

  return (
    <div className="flex flex-col items-center gap-2">
      {/* SVG ring */}
      <svg width={90} height={90} viewBox="0 0 90 90" aria-label="Lease countdown ring">
        {/* Background track */}
        <circle
          cx={45} cy={45} r={r}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={8}
        />
        {/* Progress arc */}
        <circle
          cx={45} cy={45} r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 45 45)"
          style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s ease' }}
        />
        {/* Center: number */}
        <text
          x={45} y={40}
          textAnchor="middle"
          fill="currentColor"
          fontSize={14}
          fontWeight="700"
        >
          {isExpired ? '0' : daysLeft}
        </text>
        {/* Center: label */}
        <text
          x={45} y={55}
          textAnchor="middle"
          fill="#94a3b8"
          fontSize={10}
        >
          {isExpired ? 'Expired' : 'days'}
        </text>
      </svg>

      {/* Date range */}
      {start && end && (
        <p className="text-xs text-muted-foreground text-center">
          {format(start, 'MMM d, yyyy')} – {format(end, 'MMM d, yyyy')}
        </p>
      )}
    </div>
  )
}
