import { Clock, UserPlus, Play, CheckCircle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utils/formatters'

const STEPS = [
  { key: 'pending',     label: 'Submitted',  icon: Clock },
  { key: 'assigned',    label: 'Assigned',   icon: UserPlus },
  { key: 'in_progress', label: 'In Progress', icon: Play },
  { key: 'completed',   label: 'Completed',  icon: CheckCircle },
]

const STATUS_ORDER = { pending: 0, assigned: 1, in_progress: 2, completed: 3, cancelled: -1, rejected: -1 }

/**
 * MaintenanceProgressStepper
 *
 * Props:
 *   status         — current maintenance status
 *   created_at     — ISO date string
 *   assigned_at    — ISO date string (optional)
 *   scheduled_date — ISO date string (optional)
 *   completed_date — ISO date string (optional)
 */
export default function MaintenanceProgressStepper({
  status,
  created_at,
  assigned_at,
  scheduled_date,
  completed_date,
}) {
  const currentIdx = STATUS_ORDER[status] ?? -1

  if (status === 'cancelled' || status === 'rejected') {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/20">
        <XCircle className="size-5 text-destructive" />
        <div>
          <span className="text-sm font-medium capitalize text-destructive">{status}</span>
          {created_at && (
            <p className="text-xs text-muted-foreground">Submitted {formatDate(created_at)}</p>
          )}
        </div>
      </div>
    )
  }

  const dateLookup = {
    pending: created_at,
    assigned: assigned_at ?? scheduled_date,
    in_progress: scheduled_date,
    completed: completed_date,
  }

  return (
    <>
      {/* Desktop: horizontal */}
      <div className="hidden sm:flex items-start gap-0">
        {STEPS.map((step, idx) => {
          const done = idx <= currentIdx
          const isCurrent = idx === currentIdx
          const Icon = step.icon
          const date = dateLookup[step.key]

          return (
            <div key={step.key} className="flex items-start">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'size-9 rounded-full flex items-center justify-center border-2 transition-colors',
                    done
                      ? 'bg-primary border-primary text-primary-foreground'
                      : isCurrent
                        ? 'border-primary text-primary bg-primary/10'
                        : 'border-muted text-muted-foreground bg-muted/30',
                  )}
                >
                  <Icon className="size-4" />
                </div>
                <span className={cn('text-[10px] text-center', done ? 'font-semibold' : 'text-muted-foreground')}>
                  {step.label}
                </span>
                {date && done && (
                  <span className="text-[9px] text-muted-foreground">{formatDate(date, 'dd MMM')}</span>
                )}
              </div>
              {idx < STEPS.length - 1 && (
                <div className={cn('h-0.5 w-10 mt-4 mx-1', idx < currentIdx ? 'bg-primary' : 'bg-muted')} />
              )}
            </div>
          )
        })}
      </div>

      {/* Mobile: vertical */}
      <div className="flex sm:hidden flex-col gap-0">
        {STEPS.map((step, idx) => {
          const done = idx <= currentIdx
          const Icon = step.icon
          const date = dateLookup[step.key]

          return (
            <div key={step.key} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'size-8 rounded-full flex items-center justify-center border-2',
                    done
                      ? 'bg-primary border-primary text-primary-foreground'
                      : 'border-muted text-muted-foreground',
                  )}
                >
                  <Icon className="size-3.5" />
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={cn('w-0.5 flex-1 min-h-[20px]', idx < currentIdx ? 'bg-primary' : 'bg-muted')} />
                )}
              </div>
              <div className="pb-4">
                <p className={cn('text-sm', done ? 'font-semibold' : 'text-muted-foreground')}>{step.label}</p>
                {date && done && (
                  <p className="text-xs text-muted-foreground">{formatDate(date)}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
