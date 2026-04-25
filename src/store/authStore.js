import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import apiClient from '@/config/axios'
import { ROLE_DASHBOARD_MAP, ROLES } from '@/config/permissions'

const useAuthStore = create(
  persist(
    (set, get) => ({
      // ── State ──────────────────────────────────────────────────────────────
      user: null,           // { id, name, email, roles, permissions, avatar, phone }
      token: null,
      isAuthenticated: false,
      isLoading: false,

      // ── Actions ────────────────────────────────────────────────────────────

      /**
       * Set authenticated user + token; also updates axios default header.
       */
      setAuth: (user, token) => {
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`
        set({ user, token, isAuthenticated: true, isLoading: false })
      },

      /**
       * Clear all auth state, remove axios header, wipe localStorage.
       */
      logout: () => {
        delete apiClient.defaults.headers.common['Authorization']
        localStorage.removeItem('rental_pms_auth')
        set({ user: null, token: null, isAuthenticated: false, isLoading: false })
      },

      /**
       * Merge partial data into the user object.
       */
      updateUser: (data) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...data } : data,
        })),

      setLoading: (bool) => set({ isLoading: bool }),

      // ── Permission / role helpers ──────────────────────────────────────────

      hasPermission: (permission) => {
        const { user } = get()
        const roles = user?.roles ?? []
        if (roles.includes(ROLES.SUPER_ADMIN) || roles.includes(ROLES.ADMIN)) return true
        return user?.permissions?.includes(permission) ?? false
      },

      hasRole: (role) => {
        const { user } = get()
        return user?.roles?.includes(role) ?? false
      },

      hasAnyRole: (rolesArr = []) => {
        const { user } = get()
        return rolesArr.some((r) => user?.roles?.includes(r))
      },

      /**
       * Return the best dashboard path for the current user's roles.
       */
      getDefaultDashboard: () => {
        const { user } = get()
        const roles = user?.roles ?? []
        for (const role of roles) {
          if (ROLE_DASHBOARD_MAP[role]) return ROLE_DASHBOARD_MAP[role]
        }
        return '/dashboard/admin'
      },
    }),
    {
      name: 'rental_pms_auth',
      // Only persist token + user; rehydrate axios header on load
      partialize: (state) => ({ token: state.token, user: state.user }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${state.token}`
          // Mark as authenticated after rehydration
          state.isAuthenticated = true
        }
      },
    },
  ),
)

export default useAuthStore
