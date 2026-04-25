import { create } from 'zustand'

const useNotificationStore = create((set, get) => ({
  // ── State ────────────────────────────────────────────────────────────────
  unreadCount: 0,
  lastFetched: null,   // ISO timestamp

  // ── Actions ──────────────────────────────────────────────────────────────

  setUnreadCount: (n) =>
    set({ unreadCount: Math.max(0, n), lastFetched: new Date().toISOString() }),

  increment: () =>
    set((state) => ({ unreadCount: state.unreadCount + 1 })),

  reset: () =>
    set({ unreadCount: 0, lastFetched: new Date().toISOString() }),
}))

export default useNotificationStore
