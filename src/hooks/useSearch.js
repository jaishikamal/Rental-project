import { useQuery } from '@tanstack/react-query'
import { useDebounce } from './useDebounce'
import {
  globalSearch,
  advancedPropertySearch,
  advancedTenantSearch,
} from '@/api/searchApi'

// ── Query keys ────────────────────────────────────────────────────────────────
export const searchKeys = {
  global:     (q)  => ['search', 'global', q],
  properties: (p)  => ['search', 'properties', p],
  tenants:    (p)  => ['search', 'tenants', p],
}

// ── Hooks ─────────────────────────────────────────────────────────────────────

/**
 * Debounced global search — only fires when q.length > 2 after 400 ms of idle.
 */
export function useGlobalSearch(q) {
  const debouncedQ = useDebounce(q, 400)
  return useQuery({
    queryKey: searchKeys.global(debouncedQ),
    queryFn:  () => globalSearch(debouncedQ).then((r) => r.data),
    enabled:  typeof debouncedQ === 'string' && debouncedQ.length > 2,
    staleTime: 30 * 1000, // search results stale after 30 s
  })
}

export function useAdvancedPropertySearch(params, enabled = true) {
  return useQuery({
    queryKey: searchKeys.properties(params),
    queryFn:  () => advancedPropertySearch(params).then((r) => r.data),
    enabled,
  })
}

export function useAdvancedTenantSearch(params, enabled = true) {
  return useQuery({
    queryKey: searchKeys.tenants(params),
    queryFn:  () => advancedTenantSearch(params).then((r) => r.data),
    enabled,
  })
}
