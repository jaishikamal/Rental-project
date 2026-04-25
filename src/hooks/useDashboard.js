import { useQuery } from '@tanstack/react-query'
import {
  getAdminDashboard,
  getLandlordDashboard,
  getTenantDashboard,
  getMaintenanceDashboard,
} from '@/api/dashboardApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const dashboardKeys = {
  admin:       () => ['dashboard', 'admin'],
  landlord:    () => ['dashboard', 'landlord'],
  tenant:      () => ['dashboard', 'tenant'],
  maintenance: () => ['dashboard', 'maintenance'],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useAdminDashboard() {
  return useQuery({
    queryKey: dashboardKeys.admin(),
    queryFn:  () => getAdminDashboard().then((r) => r.data),
    staleTime: 2 * 60 * 1000, // 2 min — dashboards refresh more frequently
  })
}

export function useLandlordDashboard() {
  return useQuery({
    queryKey: dashboardKeys.landlord(),
    queryFn:  () => getLandlordDashboard().then((r) => r.data),
    staleTime: 2 * 60 * 1000,
  })
}

export function useTenantDashboard() {
  return useQuery({
    queryKey: dashboardKeys.tenant(),
    queryFn:  () => getTenantDashboard().then((r) => r.data),
    staleTime: 2 * 60 * 1000,
  })
}

export function useMaintenanceDashboard() {
  return useQuery({
    queryKey: dashboardKeys.maintenance(),
    queryFn:  () => getMaintenanceDashboard().then((r) => r.data),
    staleTime: 2 * 60 * 1000,
  })
}
