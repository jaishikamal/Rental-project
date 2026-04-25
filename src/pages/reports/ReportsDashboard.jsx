import { Link } from 'react-router-dom'
import {
  Building2,
  DollarSign,
  Wrench,
  Users,
  CreditCard,
  ArrowRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import PageHeader from '@/components/common/PageHeader'
import usePageTitle from '@/hooks/usePageTitle'
import ROUTES from '@/config/routes'

const reports = [
  {
    title: 'Occupancy Report',
    description: 'Track property and unit occupancy rates, vacancy trends, and turnover metrics.',
    icon: Building2,
    color: 'blue',
    href: ROUTES.REPORTS.OCCUPANCY,
  },
  {
    title: 'Revenue Report',
    description: 'Analyze rental income, revenue trends, and compare against targets.',
    icon: DollarSign,
    color: 'green',
    href: ROUTES.REPORTS.REVENUE,
  },
  {
    title: 'Payment Collection',
    description: 'Monitor payment collection rates, aging receivables, and overdue accounts.',
    icon: CreditCard,
    color: 'amber',
    href: ROUTES.REPORTS.COLLECTION,
  },
  {
    title: 'Maintenance Report',
    description: 'Review maintenance request volumes, resolution times, and cost analysis.',
    icon: Wrench,
    color: 'purple',
    href: ROUTES.REPORTS.MAINTENANCE,
  },
  {
    title: 'Tenant Report',
    description: 'Tenant demographics, lease status distribution, and retention metrics.',
    icon: Users,
    color: 'slate',
    href: ROUTES.REPORTS.TENANT,
  },
]

const iconColors = {
  blue: 'bg-blue-100 text-blue-600',
  green: 'bg-green-100 text-green-600',
  amber: 'bg-amber-100 text-amber-600',
  purple: 'bg-purple-100 text-purple-600',
  slate: 'bg-slate-100 text-slate-600',
}

export default function ReportsDashboard() {
  usePageTitle('Reports')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="Generate and view reports for your properties"
        breadcrumbs={[{ label: 'Dashboard', href: '/' }, { label: 'Reports' }]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => {
          const Icon = report.icon
          return (
            <Card key={report.title} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-4">
                  <div
                    className={`flex items-center justify-center rounded-full p-3 shrink-0 ${iconColors[report.color]}`}
                  >
                    <Icon className="size-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg">{report.title}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {report.description}
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link to={report.href}>
                    View Report <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
