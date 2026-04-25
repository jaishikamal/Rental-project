import { useMemo } from 'react'
import { Wrench } from 'lucide-react'

import { useLandlordMaintenance } from '@/hooks/useLandlordPortal'
import { formatDate, formatRelativeTime } from '@/utils/formatters'
import StatusBadge from '@/components/common/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

export default function LandlordMaintenance() {
  const { data, isLoading } = useLandlordMaintenance({})
  const requests = data?.data ?? data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Maintenance Requests</h1>
        <p className="text-sm text-muted-foreground">View maintenance requests across your properties</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : !Array.isArray(requests) || requests.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Wrench className="size-12 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No maintenance requests.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <Card key={req.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium truncate">{req.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {req.property_name} · {req.unit_name} · {req.tenant_name}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <StatusBadge status={req.status} type="maintenance" />
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {req.priority}
                      </Badge>
                      {req.category && (
                        <Badge variant="outline" className="text-[10px] capitalize">
                          {req.category.replace('_', ' ')}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {formatRelativeTime(req.created_at)}
                  </span>
                </div>
                {req.description && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{req.description}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
