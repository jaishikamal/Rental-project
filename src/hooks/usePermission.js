import useAuthStore from '@/store/authStore'

/**
 * Returns permission and role helpers sourced from the auth store.
 *
 * Usage:
 *   const { can, is, canAny, canAll, isAny } = usePermission()
 *   can('property.create')        → boolean
 *   is('admin')                   → boolean
 *   canAny(['lease.view', 'lease.create'])  → true if at least one matches
 *   canAll(['lease.view', 'lease.edit'])    → true only if all match
 *   isAny(['admin', 'landlord'])   → true if user has at least one role
 */
export function usePermission() {
  const { hasPermission, hasRole, hasAnyRole } = useAuthStore()

  return {
    /** Check a single permission string, e.g. 'property.create' */
    can: (permission) => hasPermission(permission),

    /** Check a single role slug, e.g. 'admin' */
    is: (role) => hasRole(role),

    /** True if the user has AT LEAST ONE of the given permissions */
    canAny: (permissions = []) => permissions.some((p) => hasPermission(p)),

    /** True if the user has ALL of the given permissions */
    canAll: (permissions = []) => permissions.every((p) => hasPermission(p)),

    /** True if the user has AT LEAST ONE of the given roles */
    isAny: (roles = []) => hasAnyRole(roles),
  }
}
