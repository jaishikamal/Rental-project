import { Skeleton } from '@/components/ui/skeleton'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { formatCurrency } from '@/utils/formatters'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-background p-3 shadow-md text-sm">
      <p className="font-medium mb-2">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  )
}

/**
 * RevenueChart
 *
 * Props:
 *   data      — [{ month: string, revenue: number, target?: number }]
 *   isLoading — shows skeleton placeholder
 *   height    — chart height in px (default 300)
 */
export default function RevenueChart({ data = [], isLoading = false, height = 300 }) {
  if (isLoading) {
    return <Skeleton style={{ height }} className="w-full rounded-xl" />
  }

  const hasTarget = data.some((d) => d.target != null)

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}   />
          </linearGradient>
          <linearGradient id="gradTarget" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#94a3b8" stopOpacity={0.1} />
            <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}   />
          </linearGradient>
        </defs>

        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />

        <XAxis
          dataKey="month"
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tickFormatter={(v) =>
            formatCurrency(v).replace(/NPR\s?/, 'Rs ')
          }
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={74}
        />

        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />

        <Area
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke="#3b82f6"
          strokeWidth={2}
          fill="url(#gradRevenue)"
          dot={false}
          activeDot={{ r: 4 }}
        />

        {hasTarget && (
          <Area
            type="monotone"
            dataKey="target"
            name="Target"
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray="5 4"
            fill="url(#gradTarget)"
            dot={false}
            activeDot={{ r: 4 }}
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  )
}
