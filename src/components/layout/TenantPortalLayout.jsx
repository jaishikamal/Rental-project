import { useEffect } from 'react'
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Home,
  FileText,
  CreditCard,
  Wrench,
  FolderOpen,
  Bell,
  User,
  LogOut,
  Menu,
} from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'

import useAuthStore from '@/store/authStore'
import { logout as logoutApi } from '@/api/authApi'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { useTenantPortalNotifications } from '@/hooks/useTenantPortal'
import { getInitials } from '@/utils/formatters'

const NAV_ITEMS = [
  { label: 'Home',        icon: Home,       to: ROUTES.PORTAL.TENANT },
  { label: 'My Lease',    icon: FileText,   to: `${ROUTES.PORTAL.TENANT}/lease` },
  { label: 'Payments',    icon: CreditCard, to: `${ROUTES.PORTAL.TENANT}/payments` },
  { label: 'Maintenance', icon: Wrench,     to: `${ROUTES.PORTAL.TENANT}/maintenance` },
  { label: 'Documents',   icon: FolderOpen, to: `${ROUTES.PORTAL.TENANT}/documents` },
  { label: 'Notifications', icon: Bell,     to: `${ROUTES.PORTAL.TENANT}/notifications` },
  { label: 'Profile',     icon: User,       to: `${ROUTES.PORTAL.TENANT}/profile` },
]

// Bottom-bar items (mobile) — subset
const TAB_ITEMS = NAV_ITEMS.slice(0, 5)

function SideNav() {
  const location = useLocation()

  return (
    <nav className="flex flex-col gap-1 p-3">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const isActive =
          item.to === ROUTES.PORTAL.TENANT
            ? location.pathname === ROUTES.PORTAL.TENANT
            : location.pathname.startsWith(item.to)

        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === ROUTES.PORTAL.TENANT}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground',
            )}
          >
            <Icon className="size-4" />
            {item.label}
          </NavLink>
        )
      })}
    </nav>
  )
}

export default function TenantPortalLayout() {
  const { user, logout: clearAuth } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const { data: notifications } = useTenantPortalNotifications()
  const unreadCount = notifications?.filter((n) => !n.read_at)?.length ?? 0

  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onSuccess: () => {
      clearAuth()
      navigate('/login', { replace: true })
    },
    onError: () => {
      clearAuth()
      navigate('/login', { replace: true })
    },
  })

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* ── Desktop side nav ──────────────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-56 border-r bg-card shrink-0">
        <div className="flex items-center gap-2 px-4 h-14 border-b">
          <Home className="size-5 text-primary" />
          <span className="font-semibold text-sm">Tenant Portal</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          <SideNav />
        </div>
        <div className="p-3 border-t">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground"
            onClick={() => navigate(useAuthStore.getState().getDefaultDashboard())}
          >
            <LogOut className="size-4" />
            Back to Dashboard
          </Button>
        </div>
      </aside>

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top navbar */}
        <header className="flex items-center justify-between h-14 px-4 border-b bg-card shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-56 p-0">
                <div className="flex items-center gap-2 px-4 h-14 border-b">
                  <Home className="size-5 text-primary" />
                  <span className="font-semibold text-sm">Tenant Portal</span>
                </div>
                <SideNav />
              </SheetContent>
            </Sheet>
            <h1 className="text-sm font-semibold md:hidden">Tenant Portal</h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => navigate(`${ROUTES.PORTAL.TENANT}/notifications`)}
            >
              <Bell className="size-5" />
              {unreadCount > 0 && (
                <Badge variant="destructive" className="absolute -top-1 -right-1 size-5 p-0 text-[10px] flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 px-2">
                  <Avatar className="size-7">
                    <AvatarImage src={user?.avatar} />
                    <AvatarFallback className="text-xs">{getInitials(user?.name)}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium hidden sm:inline">{user?.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => navigate(`${ROUTES.PORTAL.TENANT}/profile`)}>
                  <User className="size-4 mr-2" />
                  My Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate(useAuthStore.getState().getDefaultDashboard())}>
                  <Home className="size-4 mr-2" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => logoutMutation.mutate()}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="size-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          <div className="p-4 md:p-6 max-w-screen-xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* ── Mobile bottom tab bar ─────────────────────────────────────────── */}
      <div className="md:hidden fixed bottom-0 inset-x-0 border-t bg-card z-50">
        <nav className="flex items-center justify-around h-14">
          {TAB_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive =
              item.to === ROUTES.PORTAL.TENANT
                ? location.pathname === ROUTES.PORTAL.TENANT
                : location.pathname.startsWith(item.to)

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROUTES.PORTAL.TENANT}
                className={cn(
                  'flex flex-col items-center gap-0.5 text-[10px] font-medium',
                  isActive ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                <Icon className="size-5" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
