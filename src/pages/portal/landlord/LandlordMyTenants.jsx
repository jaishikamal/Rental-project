import { Users, Mail, Phone, Building2, Home } from 'lucide-react'

import { useLandlordTenants } from '@/hooks/useLandlordPortal'
import { getInitials } from '@/utils/formatters'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import StatusBadge from '@/components/common/StatusBadge'

export default function LandlordMyTenants() {
  const { data, isLoading } = useLandlordTenants()
  const tenants = data?.data ?? data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Tenants</h1>
        <p className="text-sm text-muted-foreground">
          {Array.isArray(tenants) ? tenants.length : 0} tenant{tenants.length !== 1 ? 's' : ''} across your properties
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : !Array.isArray(tenants) || tenants.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="size-12 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No tenants found.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tenants.map((tenant) => (
            <Card key={tenant.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar className="size-10">
                    <AvatarImage src={tenant.avatar} />
                    <AvatarFallback>{getInitials(tenant.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="font-medium text-sm truncate">{tenant.name}</h3>
                    {tenant.lease_status && (
                      <StatusBadge status={tenant.lease_status} type="lease" />
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 text-sm">
                  {tenant.property_name && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="size-3.5 shrink-0" />
                      <span className="truncate">{tenant.property_name}</span>
                    </div>
                  )}
                  {tenant.unit_name && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Home className="size-3.5 shrink-0" />
                      <span className="truncate">{tenant.unit_name}</span>
                    </div>
                  )}
                  {tenant.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="size-3.5 shrink-0" />
                      <span className="truncate">{tenant.email}</span>
                    </div>
                  )}
                  {tenant.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="size-3.5 shrink-0" />
                      <span>{tenant.phone}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
