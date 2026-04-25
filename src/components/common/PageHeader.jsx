import { isValidElement, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import useUiStore from '@/store/uiStore'
import { usePermission } from '@/hooks/usePermission'

const renderIcon = (icon) => {
  if (!icon) return null
  if (isValidElement(icon)) return icon
  const Icon = icon
  return <Icon className="mr-1.5 size-4" />
}

/**
 * PageHeader
 *
 * Props:
 *   title        — page title (also stored in uiStore)
 *   subtitle     — optional subtitle text
 *   breadcrumbs  — [{ label, href? }]
 *   actions      — [{ label, icon?, onClick?, href?, permission?, variant? }]
 *                  — actions are hidden if the user lacks the required permission
 */
export default function PageHeader({ title, subtitle, breadcrumbs, actions }) {
  const setPageTitle = useUiStore((s) => s.setPageTitle)
  const { can } = usePermission()

  useEffect(() => {
    setPageTitle(title)
    return () => setPageTitle('')
  }, [title, setPageTitle])

  const visibleActions = actions?.filter((a) => !a.permission || can(a.permission)) ?? []

  return (
    <div className="mb-6">
      {/* ── Breadcrumbs ── */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center flex-wrap gap-1 text-sm text-muted-foreground mb-2">
          {breadcrumbs.map((crumb, idx) => (
            <span key={idx} className="flex items-center gap-1">
              {idx > 0 && <ChevronRight className="size-3.5 shrink-0" />}
              {crumb.href && idx < breadcrumbs.length - 1 ? (
                <Link
                  to={crumb.href}
                  className="hover:text-foreground transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  className={cn(
                    idx === breadcrumbs.length - 1
                      ? 'text-foreground font-medium'
                      : '',
                  )}
                >
                  {crumb.label}
                </span>
              )}
            </span>
          ))}
        </nav>
      )}

      {/* ── Title row ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-foreground tracking-tight">{title}</h1>
          {subtitle && (
            <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>

        {visibleActions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {visibleActions.map((action, idx) =>
              action.href ? (
                <Button
                  key={idx}
                  asChild
                  variant={action.variant ?? 'default'}
                  size="sm"
                >
                  <Link to={action.href}>
                    {renderIcon(action.icon)}
                    {action.label}
                  </Link>
                </Button>
              ) : (
                <Button
                  key={idx}
                  variant={action.variant ?? 'default'}
                  size="sm"
                  onClick={action.onClick}
                >
                  {renderIcon(action.icon)}
                  {action.label}
                </Button>
              ),
            )}
          </div>
        )}
      </div>
    </div>
  )
}
