import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  getSettings,
  updateSettings,
  getSettingsByGroup,
  getPublicSettings,
} from '@/api/settingsApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const settingKeys = {
  all:    ()      => ['settings'],
  group:  (group) => ['settings', 'group', group],
  public: ()      => ['settings', 'public'],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useSettings() {
  return useQuery({
    queryKey: settingKeys.all(),
    queryFn:  () => getSettings().then((r) => r.data),
  })
}

export function useSettingsByGroup(group) {
  return useQuery({
    queryKey: settingKeys.group(group),
    queryFn:  () => getSettingsByGroup(group).then((r) => r.data),
    enabled:  !!group,
  })
}

export function usePublicSettings() {
  return useQuery({
    queryKey: settingKeys.public(),
    queryFn:  () => getPublicSettings().then((r) => r.data),
    staleTime: 10 * 60 * 1000, // public settings rarely change
  })
}

// ── Mutations ─────────────────────────────────────────────────────────────────
export function useUpdateSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => updateSettings(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: settingKeys.all() })
      qc.invalidateQueries({ queryKey: ['settings'] })
      toast.success('Settings saved')
    },
    onError: (err) => toast.error(err?.message ?? 'Failed to save settings'),
  })
}
