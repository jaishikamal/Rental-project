import { useEffect } from 'react'
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Home,
  Building2,
  UserCheck,
  FileText,
  Wallet,
  Wrench,
  BarChart3,
  LogOut,
  Menu,
} from 'lucide-react'
import { useMutation } from '@tanstack/react-query'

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
import { getInitials } from '@/utils/formatters'

const NAV_ITEMS = [
  { label: 'Overview',    icon: Home,      to: ROUTES.PORTAL.LANDLORD },
  { label: 'Properties',  icon: Building2, to: `${ROUTES.PORTAL.LANDLORD}/properties` },
  { label: 'Tenants',     icon: UserCheck, to: `${ROUTES.PORTAL.LANDLORD}/tenants` },
  { label: 'Leases',      icon: FileText,  to: `${ROUTES.PORTAL.LANDLORD}/leases` },
  { label: 'Revenue',     icon: Wallet,    to: `${ROUTES.PORTAL.LANDLORD}/revenue` },
  { label: 'Maintenance', icon: Wrench,    to: `${ROUTES.PORTAL.LANDLORD}/maintenance` },
  { label: 'Reports',     icon: BarChart3, to: `${ROUTES.PORTAL.LANDLORD}/reports` },
]

function SideNav() {
  const location = useLocation()

  return (
    <nav className="flex flex-col gap-1 p-3">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const isActive =
          item.to === ROUTES.PORTAL.LANDLORD
            ? location.pathname === ROUTES.PORTAL.LANDLORD
            : location.pathname.startsWith(item.to)

        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === ROUTES.PORTAL.LANDLORD}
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

export default function LandlordPortalLayout() {
  const { user, logout: clearAuth } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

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
          <Building2 className="size-5 text-primary" />
          <span className="font-semibold text-sm">Landlord Portal</span>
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
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-56 p-0">
                <div className="flex items-center gap-2 px-4 h-14 border-b">
                  <Building2 className="size-5 text-primary" />
                  <span className="font-semibold text-sm">Landlord Portal</span>
                </div>
                <SideNav />
              </SheetContent>
            </Sheet>
            <h1 className="text-sm font-semibold md:hidden">Landlord Portal</h1>
          </div>

          <div className="flex items-center gap-2">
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
                <DropdownMenuItem onClick={() => navigate(useAuthStore.getState().getDefaultDashboard())}>
                  <Home className="size-4 mr-2" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator />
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
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-6 max-w-screen-xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
