import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import useUiStore from '@/store/uiStore'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { TooltipProvider } from '@/components/ui/tooltip'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { useConfirmStore } from '@/hooks/useConfirm'

export default function AppLayout() {
  const location = useLocation()
  const { sidebarOpen, sidebarCollapsed, toggleSidebar } = useUiStore()
  const { open, title, description, confirmLabel, cancelLabel, variant, _accept, _reject } =
    useConfirmStore()

  // Close mobile sidebar on route change
  useEffect(() => {
    if (sidebarOpen) toggleSidebar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-screen bg-background overflow-hidden">
        {/* ── Desktop sidebar (permanent) ─────────────────────────────────── */}
        <div className="hidden md:flex relative shrink-0">
          <Sidebar />
        </div>

        {/* ── Mobile sidebar (Sheet overlay) ──────────────────────────────── */}
        <Sheet open={sidebarOpen} onOpenChange={toggleSidebar}>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar onClose={toggleSidebar} />
          </SheetContent>
        </Sheet>

        {/* ── Main content area ────────────────────────────────────────────── */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-y-auto">
            <div className="p-4 md:p-6 max-w-screen-2xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
      <ConfirmDialog
        open={open}
        onOpenChange={(v) => { if (!v) _reject() }}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
        cancelLabel={cancelLabel}
        variant={variant === 'destructive' ? 'danger' : 'default'}
        onConfirm={_accept}
      />
    </TooltipProvider>
  )
}
