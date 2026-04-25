import { useQuery } from '@tanstack/react-query'
import {
  getLandlordPortalDashboard,
  getLandlordPortalProperties,
  getLandlordPortalTenants,
  getLandlordPortalLeases,
  getLandlordPortalRevenue,
  getLandlordPortalMaintenance,
  getLandlordOccupancyReport,
  getLandlordPaymentReport,
} from '@/api/landlordPortalApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const landlordPortalKeys = {
  dashboard:      ()  => ['landlord-portal', 'dashboard'],
  properties:     (p) => ['landlord-portal', 'properties', p],
  tenants:        ()  => ['landlord-portal', 'tenants'],
  leases:         (p) => ['landlord-portal', 'leases', p],
  revenue:        (p) => ['landlord-portal', 'revenue', p],
  maintenance:    (p) => ['landlord-portal', 'maintenance', p],
  occupancyReport:(p) => ['landlord-portal', 'occupancy-report', p],
  paymentReport:  (p) => ['landlord-portal', 'payment-report', p],
}

// ── Queries ───────────────────────────────────────────────────────────────────
export function useLandlordPortalDashboard() {
  return useQuery({
    queryKey: landlordPortalKeys.dashboard(),
    queryFn:  () => getLandlordPortalDashboard().then((r) => r.data),
    staleTime: 2 * 60 * 1000,
  })
}

export function useLandlordProperties(params) {
  return useQuery({
    queryKey: landlordPortalKeys.properties(params),
    queryFn:  () => getLandlordPortalProperties(params).then((r) => r.data),
  })
}

export function useLandlordTenants() {
  return useQuery({
    queryKey: landlordPortalKeys.tenants(),
    queryFn:  () => getLandlordPortalTenants().then((r) => r.data),
  })
}

export function useLandlordLeases(params) {
  return useQuery({
    queryKey: landlordPortalKeys.leases(params),
    queryFn:  () => getLandlordPortalLeases(params).then((r) => r.data),
  })
}

export function useLandlordRevenue(params) {
  return useQuery({
    queryKey: landlordPortalKeys.revenue(params),
    queryFn:  () => getLandlordPortalRevenue(params).then((r) => r.data),
  })
}

export function useLandlordMaintenance(params) {
  return useQuery({
    queryKey: landlordPortalKeys.maintenance(params),
    queryFn:  () => getLandlordPortalMaintenance(params).then((r) => r.data),
  })
}

export function useLandlordOccupancyReport(params) {
  return useQuery({
    queryKey: landlordPortalKeys.occupancyReport(params),
    queryFn:  () => getLandlordOccupancyReport(params).then((r) => r.data),
  })
}

export function useLandlordPaymentReport(params) {
  return useQuery({
    queryKey: landlordPortalKeys.paymentReport(params),
    queryFn:  () => getLandlordPaymentReport(params).then((r) => r.data),
  })
}
