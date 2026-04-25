import { useSearchParams, Link } from 'react-router-dom'
import {
  Building2,
  Users,
  FileText,
  CreditCard,
  Search,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import PageHeader from '@/components/common/PageHeader'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { useGlobalSearch } from '@/hooks/useSearch'
import usePageTitle from '@/hooks/usePageTitle'
import ROUTES from '@/config/routes'

const sectionConfig = {
  properties: {
    icon: Building2,
    label: 'Properties',
    getHref: (item) => ROUTES.PROPERTIES.DETAIL(item.id),
    getTitle: (item) => item.name,
    getSub: (item) => item.address ?? item.type,
  },
  tenants: {
    icon: Users,
    label: 'Tenants',
    getHref: (item) => ROUTES.TENANTS.DETAIL(item.id),
    getTitle: (item) => item.name,
    getSub: (item) => item.email ?? item.phone,
  },
  leases: {
    icon: FileText,
    label: 'Leases',
    getHref: (item) => ROUTES.LEASES.DETAIL(item.id),
    getTitle: (item) => item.reference ?? `Lease #${item.id}`,
    getSub: (item) => item.tenant_name ?? item.property_name,
  },
  payments: {
    icon: CreditCard,
    label: 'Payments',
    getHref: (item) => ROUTES.PAYMENTS.DETAIL(item.id),
    getTitle: (item) => item.reference ?? `Payment #${item.id}`,
    getSub: (item) => item.tenant_name ?? item.amount,
  },
}

function ResultSection({ type, items }) {
  const config = sectionConfig[type]
  if (!config || !items?.length) return null

  const Icon = config.icon
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Icon className="size-4" />
          {config.label}
          <Badge variant="secondary" className="ml-auto">{items.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {items.map((item) => (
          <Link
            key={item.id}
            to={config.getHref(item)}
            className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-muted transition-colors"
          >
            <div>
              <p className="text-sm font-medium">{config.getTitle(item)}</p>
              {config.getSub(item) && (
                <p className="text-xs text-muted-foreground">{config.getSub(item)}</p>
              )}
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}

export default function SearchResults() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  usePageTitle(query ? `Search: ${query}` : 'Search')

  const { data, isLoading } = useGlobalSearch(query)
  const results = data?.data ?? data ?? {}

  const totalCount = Object.values(results).reduce(
    (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
    0,
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Search Results"
        subtitle={
          query
            ? `${totalCount} result${totalCount !== 1 ? 's' : ''} for "${query}"`
            : 'Enter a search term to get started'
        }
        breadcrumbs={[{ label: 'Dashboard', href: '/' }, { label: 'Search' }]}
      />

      {!query && (
        <EmptyState
          icon={Search}
          title="No search query"
          description="Use the search bar in the header to search across your data."
        />
      )}

      {query && isLoading && <LoadingSpinner />}

      {query && !isLoading && totalCount === 0 && (
        <EmptyState
          icon={Search}
          title="No results found"
          description={`No matches found for "${query}". Try a different search term.`}
        />
      )}

      {query && !isLoading && totalCount > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Object.entries(results).map(([type, items]) => (
            <ResultSection key={type} type={type} items={items} />
          ))}
        </div>
      )}
    </div>
  )
}
