import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  Menu,
  Bell,
  Search,
  User,
  Settings,
  LogOut,
  ChevronDown,
  LayoutDashboard,
} from 'lucide-react'
import toast from 'react-hot-toast'

import useAuthStore from '@/store/authStore'
import useUiStore from '@/store/uiStore'
import useNotificationStore from '@/store/notificationStore'
import { logout as logoutApi } from '@/api/authApi'
import { getUnreadCount } from '@/api/notificationsApi'
import { ROUTES } from '@/config/routes'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import GlobalSearch from '@/components/common/GlobalSearch'
import { getInitials } from '@/utils/formatters'

// ── Notification polling interval (ms) ───────────────────────────────────────
const POLL_INTERVAL = 60_000

// ── Component ─────────────────────────────────────────────────────────────────
export default function Navbar() {
  const navigate = useNavigate()
  const [searchOpen, setSearchOpen] = useState(false)
  const { user, logout, getDefaultDashboard } = useAuthStore()
  const { pageTitle, breadcrumbs, toggleSidebar } = useUiStore()
  const { unreadCount, setUnreadCount } = useNotificationStore()

  // Poll unread notification count
  useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: () =>
      getUnreadCount().then((res) => {
        setUnreadCount(res.data?.count ?? 0)
        return res
      }),
    refetchInterval: POLL_INTERVAL,
    retry: false,
  })

  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onSettled: () => {
      logout()
      navigate(ROUTES.AUTH.LOGIN, { replace: true })
    },
    onError: () => toast.error('Logout request failed, but you have been signed out locally.'),
  })

  // Global keyboard shortcut handled by GlobalSearch component itself

  return (
    <header className="sticky top-0 z-40 flex items-center gap-4 h-14 px-4 bg-background/80 backdrop-blur-sm border-b border-border">
      {/* Mobile hamburger */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden shrink-0"
        onClick={toggleSidebar}
      >
        <Menu className="w-5 h-5" />
      </Button>

      {/* Page title / breadcrumbs */}
      <div className="flex-1 min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav className="flex items-center gap-1 text-sm text-muted-foreground">
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <span className="text-border">/</span>}
                {crumb.to ? (
                  <Link to={crumb.to} className="hover:text-foreground transition-colors truncate">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-foreground font-medium truncate">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : (
          <h1 className="text-sm font-semibold text-foreground truncate">{pageTitle}</h1>
        )}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Search button */}
        <Button
          variant="outline"
          size="sm"
          className="hidden md:flex items-center gap-2 text-muted-foreground h-8 px-3"
          onClick={() => setSearchOpen(true)}
        >
          <Search className="w-3.5 h-3.5" />
          <span className="text-xs">Search</span>
          <kbd className="hidden lg:inline-flex text-[10px] bg-muted border border-border rounded px-1.5 py-0.5 ml-1">
            ⌘K
          </kbd>
        </Button>

        <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />

        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative w-9 h-9"
          onClick={() => navigate(ROUTES.NOTIFICATIONS.LIST)}
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 text-[10px] leading-none flex items-center justify-center"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>

        <Separator orientation="vertical" className="h-5 mx-1" />

        {/* User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-accent transition-colors outline-none">
              <Avatar className="w-7 h-7">
                <AvatarImage src={user?.avatar_url} alt={user?.name} />
                <AvatarFallback className="text-[11px] bg-primary text-primary-foreground">
                  {getInitials(user?.name ?? 'U')}
                </AvatarFallback>
              </Avatar>
              <span className="hidden lg:block text-sm font-medium max-w-[120px] truncate">
                {user?.name}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground hidden lg:block" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col gap-0.5">
                  <p className="font-medium text-sm">{user?.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate(getDefaultDashboard())}>
              <LayoutDashboard className="w-4 h-4 mr-2" />
              Dashboard
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate(ROUTES.SETTINGS.PROFILE)}>
              <User className="w-4 h-4 mr-2" />
              My Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate(ROUTES.SETTINGS.SYSTEM)}>
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
