import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Building2,
  Home,
  UserCheck,
  FileText,
  CreditCard,
  Wrench,
  FolderOpen,
  BarChart3,
  Bell,
  Settings,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  Globe,
  Wallet,
  ShieldCheck,
} from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'

import useAuthStore from '@/store/authStore'
import useUiStore from '@/store/uiStore'
import { logout as logoutApi } from '@/api/authApi'
import { ROUTES } from '@/config/routes'
import { ROLES } from '@/config/permissions'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { getInitials } from '@/utils/formatters'

// ── Nav item definitions ─────────────────────────────────────────────────────
const NAV_GROUPS = [
  {
    label: 'Admin & Manager',
    roles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PROPERTY_MANAGER],
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, to: ROUTES.DASHBOARD.ADMIN, end: true },
      { label: 'Users', icon: Users, to: ROUTES.USERS.LIST, permission: 'users-list' },
      {
        label: 'Properties',
        icon: Building2,
        children: [
          { label: 'All Properties', to: ROUTES.PROPERTIES.LIST },
          { label: 'Add Property', to: ROUTES.PROPERTIES.CREATE },
        ],
        permission: 'properties-list',
      },
      { label: 'Tenants', icon: UserCheck, to: ROUTES.TENANTS.LIST, permission: 'tenants-list' },
      { label: 'Leases', icon: FileText, to: ROUTES.LEASES.LIST, permission: 'leases-list' },
      { label: 'Payments', icon: CreditCard, to: ROUTES.PAYMENTS.LIST, permission: 'payments-list' },
      {
        label: 'Maintenance',
        icon: Wrench,
        to: ROUTES.MAINTENANCE.LIST,
        permission: 'maintenance-list',
      },
      {
        label: 'Documents',
        icon: FolderOpen,
        to: ROUTES.DOCUMENTS.LIST,
        permission: 'documents-list',
      },
      { label: 'Reports', icon: BarChart3, to: ROUTES.REPORTS.DASHBOARD, permission: 'reports-view' },
      { label: 'Notifications', icon: Bell, to: ROUTES.NOTIFICATIONS.LIST },
      { label: 'Settings', icon: Settings, to: ROUTES.SETTINGS.SYSTEM, permission: 'settings-manage' },
      { label: 'Roles & Permissions', icon: ShieldCheck, to: ROUTES.ROLES.LIST, permission: 'assign-roles' },
    ],
  },
  {
    label: 'Landlord',
    roles: [ROLES.LANDLORD],
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, to: ROUTES.DASHBOARD.LANDLORD, end: true },
      { label: 'My Properties', icon: Building2, to: ROUTES.PROPERTIES.LIST },
      { label: 'My Tenants', icon: UserCheck, to: ROUTES.TENANTS.LIST },
      { label: 'My Leases', icon: FileText, to: ROUTES.LEASES.LIST },
      { label: 'Revenue', icon: Wallet, to: ROUTES.PAYMENTS.LIST },
      { label: 'Maintenance', icon: Wrench, to: ROUTES.MAINTENANCE.LIST },
      { label: 'Documents', icon: FolderOpen, to: ROUTES.DOCUMENTS.LIST },
      { label: 'Notifications', icon: Bell, to: ROUTES.NOTIFICATIONS.LIST },
    ],
  },
  {
    label: 'Tenant',
    roles: [ROLES.TENANT],
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, to: ROUTES.DASHBOARD.TENANT, end: true },
      { label: 'My Lease', icon: FileText, to: ROUTES.LEASES.LIST },
      { label: 'My Payments', icon: CreditCard, to: ROUTES.PAYMENTS.LIST },
      { label: 'Maintenance', icon: Wrench, to: ROUTES.MAINTENANCE.LIST },
      { label: 'Documents', icon: FolderOpen, to: ROUTES.DOCUMENTS.LIST },
      { label: 'Notifications', icon: Bell, to: ROUTES.NOTIFICATIONS.LIST },
      { label: 'Tenant Portal', icon: Globe, to: ROUTES.PORTAL.TENANT },
    ],
  },
  {
    label: 'Maintenance',
    roles: [ROLES.MAINTENANCE_STAFF],
    items: [
      {
        label: 'Dashboard',
        icon: LayoutDashboard,
        to: ROUTES.DASHBOARD.MAINTENANCE,
        end: true,
      },
      { label: 'Requests', icon: Wrench, to: ROUTES.MAINTENANCE.LIST },
      { label: 'Notifications', icon: Bell, to: ROUTES.NOTIFICATIONS.LIST },
    ],
  },
]

// ── Single nav item (leaf) ────────────────────────────────────────────────────
function NavItem({ item, collapsed }) {
  const Icon = item.icon
  const link = (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        [
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          'hover:bg-accent hover:text-accent-foreground',
          isActive
            ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'
            : 'text-muted-foreground',
        ].join(' ')
      }
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      {!collapsed && <span>{item.label}</span>}
    </NavLink>
  )

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right">{item.label}</TooltipContent>
      </Tooltip>
    )
  }
  return link
}

// ── Nav item group (with children) ───────────────────────────────────────────
function NavGroup({ item, collapsed }) {
  const [open, setOpen] = useState(false)
  const Icon = item.icon

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            {Icon && <Icon className="w-4 h-4 shrink-0" />}
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">{item.label}</TooltipContent>
      </Tooltip>
    )
  }

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <span className="flex items-center gap-3">
          {Icon && <Icon className="w-4 h-4 shrink-0" />}
          {item.label}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="mt-0.5 ml-7 pl-3 border-l border-border space-y-0.5">
          {item.children.map((child) => (
            <NavLink
              key={child.to}
              to={child.to}
              className={({ isActive }) =>
                [
                  'block rounded-md px-3 py-1.5 text-sm transition-colors',
                  isActive
                    ? 'text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground',
                ].join(' ')
              }
            >
              {child.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Sidebar component ─────────────────────────────────────────────────────────
export default function Sidebar({ onClose }) {
  const { user, hasPermission, hasAnyRole, logout } = useAuthStore()
  const { sidebarCollapsed, setSidebarCollapsed } = useUiStore()
  const navigate = useNavigate()

  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onSettled: () => {
      logout()
      navigate(ROUTES.AUTH.LOGIN, { replace: true })
    },
    onError: () => {
      toast.error('Logout failed, but you have been signed out locally.')
    },
  })

  // Pick the nav group matching user's first role
  const roles = user?.roles?.map((r) => (typeof r === 'string' ? r : r.slug)) ?? []
  const activeGroup =
    NAV_GROUPS.find((g) => g.roles.some((r) => roles.includes(r))) ?? NAV_GROUPS[0]

  const visibleItems = activeGroup.items.filter((item) => {
    if (!item.permission) return true
    return hasPermission(item.permission)
  })

  const roleBadgeLabel = roles[0]
    ? roles[0]
        .split('-')
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(' ')
    : 'User'

  return (
    <aside
      className={[
        'flex flex-col h-full bg-card border-r border-border transition-all duration-300',
        sidebarCollapsed ? 'w-16' : 'w-64',
      ].join(' ')}
    >
      {/* Logo / Brand */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-border shrink-0">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-primary-foreground shrink-0">
          <Building2 className="w-4 h-4" />
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <p className="text-sm font-bold leading-none truncate">Rental PMS</p>
            <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
              Property Management
            </p>
          </div>
        )}
      </div>

      {/* Search shortcut */}
      {!sidebarCollapsed && (
        <div className="px-3 pt-3">
          <NavLink
            to={ROUTES.SEARCH.GLOBAL}
            className="flex items-center gap-2 w-full rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground hover:bg-accent transition-colors"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span>Search…</span>
            <kbd className="ml-auto text-[10px] bg-background border border-border rounded px-1.5 py-0.5">
              ⌘K
            </kbd>
          </NavLink>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {visibleItems.map((item) =>
          item.children ? (
            <NavGroup key={item.label} item={item} collapsed={sidebarCollapsed} />
          ) : (
            <NavItem key={item.to} item={item} collapsed={sidebarCollapsed} />
          ),
        )}
      </nav>

      {/* User block */}
      <div className="border-t border-border p-3 shrink-0">
        {sidebarCollapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => logoutMutation.mutate()}
                className="flex items-center justify-center w-full p-2 rounded-lg text-muted-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Sign out</TooltipContent>
          </Tooltip>
        ) : (
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8 shrink-0">
              <AvatarImage src={user?.avatar_url} alt={user?.name} />
              <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                {getInitials(user?.name ?? 'U')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate leading-none">{user?.name}</p>
              <Badge variant="secondary" className="mt-1 text-[10px] h-4 px-1.5">
                {roleBadgeLabel}
              </Badge>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                  className="p-1.5 rounded-md text-muted-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Sign out</TooltipContent>
            </Tooltip>
          </div>
        )}
      </div>

      {/* Collapse toggle (desktop) */}
      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="absolute -right-3 top-[72px] flex items-center justify-center w-6 h-6 rounded-full bg-background border border-border shadow-sm text-muted-foreground hover:text-foreground transition-colors z-10"
      >
        {sidebarCollapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>
    </aside>
  )
}
