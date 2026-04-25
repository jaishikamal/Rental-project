import { Building2, Home, MapPin, Users } from 'lucide-react'

import { useLandlordProperties } from '@/hooks/useLandlordPortal'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

export default function LandlordMyProperties() {
  const { data, isLoading } = useLandlordProperties({})
  const properties = data?.data ?? data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Properties</h1>
        <p className="text-sm text-muted-foreground">Overview of your property portfolio</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : !Array.isArray(properties) || properties.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Building2 className="size-12 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No properties found.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {properties.map((property) => {
            const totalUnits = property.total_units ?? 0
            const occupiedUnits = property.occupied_units ?? 0
            const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0

            return (
              <Card key={property.id}>
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Building2 className="size-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold truncate">{property.name}</h3>
                        {property.type && (
                          <Badge variant="outline" className="text-[10px] capitalize mt-1">
                            {property.type.replace('_', ' ')}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {property.address && (
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <MapPin className="size-3.5 mt-0.5 shrink-0" />
                      <span className="line-clamp-2">{property.address}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Home className="size-3.5 text-muted-foreground" />
                      <span>{totalUnits} units</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="size-3.5 text-muted-foreground" />
                      <span>{occupiedUnits} occupied</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Occupancy</span>
                      <span className="font-medium">{occupancyRate}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${occupancyRate}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
