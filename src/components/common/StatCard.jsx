import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const COLOR_MAP = {
  blue:   'bg-blue-100 text-blue-600',
  green:  'bg-green-100 text-green-600',
  red:    'bg-red-100 text-red-600',
  amber:  'bg-amber-100 text-amber-600',
  purple: 'bg-purple-100 text-purple-600',
  slate:  'bg-slate-100 text-slate-600',
}

/**
 * StatCard
 *
 * Props:
 *   title       — card label
 *   value       — primary metric (string or number)
 *   subtitle    — secondary text shown below value (only when no trend)
 *   icon        — Lucide icon component
 *   trend       — { value: string, isPositive: boolean }
 *   color       — 'blue' | 'green' | 'red' | 'amber' | 'purple' | 'slate'
 *   isLoading   — shows skeleton
 *   onClick     — makes card clickable / adds hover effect
 */
export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = 'blue',
  isLoading = false,
  onClick,
}) {
  const colorClass = COLOR_MAP[color] ?? COLOR_MAP.blue

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="size-11 rounded-full" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card
      className={cn(
        'transition-shadow',
        onClick && 'cursor-pointer hover:shadow-md',
      )}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-3">
          {/* Left: text */}
          <div className="space-y-1 flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground truncate">{title}</p>
            <p className="text-3xl font-semibold text-foreground tracking-tight truncate">{value}</p>

            {trend && (
              <div className="flex items-center gap-1">
                {trend.isPositive ? (
                  <ArrowUpRight className="size-4 text-green-600 shrink-0" />
                ) : (
                  <ArrowDownRight className="size-4 text-red-500 shrink-0" />
                )}
                <span
                  className={cn(
                    'text-sm font-medium',
                    trend.isPositive ? 'text-green-600' : 'text-red-500',
                  )}
                >
                  {trend.value}
                </span>
              </div>
            )}

            {subtitle && !trend && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>

          {/* Right: icon circle */}
          {Icon && (
            <div
              className={cn(
                'flex items-center justify-center rounded-full p-2.5 shrink-0',
                colorClass,
              )}
            >
              <Icon className="size-6" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
