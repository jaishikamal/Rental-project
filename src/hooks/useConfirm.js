import { useCallback } from 'react'
import { create } from 'zustand'

// ── Confirm dialog mini-store ─────────────────────────────────────────────────
export const useConfirmStore = create((set, get) => ({
  open: false,
  title: 'Are you sure?',
  description: '',
  confirmLabel: 'Confirm',
  cancelLabel: 'Cancel',
  variant: 'default', // 'default' | 'destructive'
  _resolve: null,

  /**
   * Opens the dialog with optional overrides and returns a Promise<boolean>.
   * Resolves true on confirm, false on cancel/close.
   */
  show: (options = {}) =>
    new Promise((resolve) => {
      set({
        open: true,
        title:        options.title        ?? 'Are you sure?',
        description:  options.description  ?? '',
        confirmLabel: options.confirmLabel ?? 'Confirm',
        cancelLabel:  options.cancelLabel  ?? 'Cancel',
        variant:      options.variant      ?? 'default',
        _resolve: resolve,
      })
    }),

  _accept: () => {
    get()._resolve?.(true)
    set({ open: false, _resolve: null })
  },

  _reject: () => {
    get()._resolve?.(false)
    set({ open: false, _resolve: null })
  },
}))

// ── Hook ──────────────────────────────────────────────────────────────────────
/**
 * Returns a `confirm(options?)` function that shows a dialog and resolves to
 * `true` (confirmed) or `false` (cancelled).
 *
 * Usage:
 *   const confirm = useConfirm()
 *   const ok = await confirm({ title: 'Delete tenant?', variant: 'destructive' })
 *   if (ok) deleteMutation.mutate(id)
 */
export function useConfirm() {
  const show = useConfirmStore((s) => s.show)
  return useCallback(show, [show])
}
