import { Skeleton } from '@/components/ui/skeleton'
import {
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from 'recharts'
import { cn } from '@/lib/utils'

function getColor(rate) {
  if (rate >= 80) return '#22c55e'
  if (rate >= 50) return '#f59e0b'
  return '#ef4444'
}

/**
 * OccupancyGauge — radial gauge showing occupancy rate.
 *
 * Props:
 *   rate         — 0–100 number
 *   totalUnits   — (optional) total unit count shown below
 *   occupiedUnits— (optional) occupied unit count shown below
 *   isLoading    — shows skeleton
 */
export default function OccupancyGauge({ rate = 0, totalUnits, occupiedUnits, isLoading = false }) {
  if (isLoading) {
    return <Skeleton className="w-full h-52 rounded-xl" />
  }

  const color   = getColor(rate)
  const clampedRate = Math.min(Math.max(rate, 0), 100)
  const chartData   = [{ value: clampedRate, fill: color }]

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-48 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="68%"
            outerRadius="100%"
            startAngle={225}
            endAngle={-45}
            data={chartData}
            barSize={18}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, 100]}
              angleAxisId={0}
              tick={false}
            />
            <RadialBar
              background={{ fill: '#f1f5f9' }}
              angleAxisId={0}
              dataKey="value"
              cornerRadius={8}
            />
          </RadialBarChart>
        </ResponsiveContainer>

        {/* Centre overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span
            className={cn('text-3xl font-bold leading-none')}
            style={{ color }}
          >
            {clampedRate}%
          </span>
          <span className="text-xs text-muted-foreground mt-0.5">Occupancy</span>
        </div>
      </div>

      {totalUnits != null && occupiedUnits != null && (
        <p className="text-sm text-muted-foreground">
          {occupiedUnits} of {totalUnits} units occupied
        </p>
      )}
    </div>
  )
}
