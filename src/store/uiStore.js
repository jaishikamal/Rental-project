import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useUiStore = create(
  persist(
    (set, get) => ({
      // ── State ──────────────────────────────────────────────────────────────
      sidebarOpen: true,
      sidebarCollapsed: false,
      pageTitle: '',
      breadcrumbs: [],   // [{ label: string, path?: string }]

      // ── Actions ────────────────────────────────────────────────────────────

      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setSidebarCollapsed: (bool) => set({ sidebarCollapsed: bool }),

      setPageTitle: (title) => set({ pageTitle: title }),

      setBreadcrumbs: (arr) => set({ breadcrumbs: arr }),
    }),
    {
      name: 'rental_pms_ui',
      // Only persist sidebar collapsed preference
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }),
    },
  ),
)

export default useUiStore
