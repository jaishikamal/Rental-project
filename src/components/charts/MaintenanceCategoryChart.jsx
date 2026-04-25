import { Skeleton } from '@/components/ui/skeleton'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-background p-3 shadow-md text-sm">
      <p className="font-medium capitalize">{String(label).replace(/_/g, ' ')}</p>
      <p className="text-blue-600">{payload[0].value} requests</p>
    </div>
  )
}

/**
 * MaintenanceCategoryChart — horizontal bar chart sorted by count desc.
 *
 * Props:
 *   data      — [{ category: string, count: number }]
 *   isLoading — shows skeleton  
 *   height    — chart height in px (default 320)
 */
export default function MaintenanceCategoryChart({ data = [], isLoading = false, height = 320 }) {
  if (isLoading) {
    return <Skeleton style={{ height }} className="w-full rounded-xl" />
  }

  const sorted = [...data].sort((a, b) => b.count - a.count)

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={sorted}
        layout="vertical"
        margin={{ top: 5, right: 24, left: 90, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
        <XAxis
          type="number"
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <YAxis
          dataKey="category"
          type="category"
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          width={88}
          tickFormatter={(v) => String(v).replace(/_/g, ' ')}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
        <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={28}>
          {sorted.map((_, idx) => (
            <Cell
              key={idx}
              fill={`hsl(${217 - idx * 12}deg 80% ${52 + idx * 3}%)`}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
