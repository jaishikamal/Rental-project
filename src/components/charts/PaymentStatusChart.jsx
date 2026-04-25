import { Skeleton } from '@/components/ui/skeleton'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'
import { formatCurrency } from '@/utils/formatters'

const STATUS_COLORS = {
  paid:      '#22c55e',
  pending:   '#3b82f6',
  overdue:   '#ef4444',
  partial:   '#f59e0b',
  cancelled: '#94a3b8',
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-lg border border-border bg-background p-3 shadow-md text-sm">
      <p className="font-medium capitalize">{d.status}</p>
      <p className="text-muted-foreground">Count: <span className="text-foreground font-medium">{d.count}</span></p>
      <p className="text-muted-foreground">Amount: <span className="text-foreground font-medium">{formatCurrency(d.amount)}</span></p>
    </div>
  )
}

function renderLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  if (percent < 0.06) return null
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text
      x={x} y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={12}
      fontWeight="700"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

/**
 * PaymentStatusChart
 *
 * Props:
 *   data      — [{ status: string, count: number, amount: number }]
 *   isLoading — shows skeleton
 *   height    — inner pie height in px (default 260)
 */
export default function PaymentStatusChart({ data = [], isLoading = false, height = 260 }) {
  if (isLoading) {
    return <Skeleton style={{ height: height + 64 }} className="w-full rounded-xl" />
  }

  const total = data.reduce((s, d) => s + d.count, 0)

  return (
    <div>
      {/* Pie */}
      <div className="relative" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={68}
              outerRadius={108}
              paddingAngle={3}
              dataKey="count"
              labelLine={false}
              label={renderLabel}
            >
              {data.map((entry, idx) => (
                <Cell
                  key={idx}
                  fill={STATUS_COLORS[entry.status?.toLowerCase()] ?? '#94a3b8'}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center total */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <p className="text-2xl font-bold leading-none">{total}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Total</p>
          </div>
        </div>
      </div>

      {/* Custom legend */}
      <div className="flex flex-wrap gap-3 justify-center mt-4">
        {data.map((d) => (
          <div key={d.status} className="flex items-center gap-1.5 text-xs">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: STATUS_COLORS[d.status?.toLowerCase()] ?? '#94a3b8' }}
            />
            <span className="capitalize text-muted-foreground">{d.status}</span>
            <span className="font-medium">{d.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
