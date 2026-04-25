import { Skeleton } from '@/components/ui/skeleton'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-background p-3 shadow-md text-sm">
      <p className="font-medium">{label}</p>
      <p className="text-blue-600">{payload[0].value}% occupied</p>
    </div>
  )
}

/**
 * OccupancyChart
 *
 * Props:
 *   data      — [{ month: string, rate: number }]  (rate 0–100)
 *   isLoading — shows skeleton
 *   height    — chart height in px (default 300)
 */
export default function OccupancyChart({ data = [], isLoading = false, height = 300 }) {
  if (isLoading) {
    return <Skeleton style={{ height }} className="w-full rounded-xl" />
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tickFormatter={(v) => `${v}%`}
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
        <Bar
          dataKey="rate"
          name="Occupancy Rate"
          fill="#3b82f6"
          radius={[4, 4, 0, 0]}
          maxBarSize={48}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
