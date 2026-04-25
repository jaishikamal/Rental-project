// ── All permission strings (match backend exactly) ───────────────────────────
export const PERMISSIONS = {
  // Users
  USERS_LIST:         'users-list',
  USERS_CREATE:       'users-create',
  USERS_VIEW:         'users-view',
  USERS_EDIT:         'users-edit',
  USERS_DELETE:       'users-delete',
  USERS_ASSIGN_ROLES: 'users-assign-roles',

  // Properties
  PROPERTIES_LIST:    'properties-list',
  PROPERTIES_CREATE:  'properties-create',
  PROPERTIES_VIEW:    'properties-view',
  PROPERTIES_EDIT:    'properties-edit',
  PROPERTIES_DELETE:  'properties-delete',

  // Units
  UNITS_LIST:         'units-list',
  UNITS_CREATE:       'units-create',
  UNITS_VIEW:         'units-view',
  UNITS_EDIT:         'units-edit',
  UNITS_DELETE:       'units-delete',

  // Tenants
  TENANTS_LIST:       'tenants-list',
  TENANTS_CREATE:     'tenants-create',
  TENANTS_VIEW:       'tenants-view',
  TENANTS_EDIT:       'tenants-edit',
  TENANTS_DELETE:     'tenants-delete',

  // Leases
  LEASES_LIST:        'leases-list',
  LEASES_CREATE:      'leases-create',
  LEASES_VIEW:        'leases-view',
  LEASES_EDIT:        'leases-edit',
  LEASES_TERMINATE:   'leases-terminate',
  LEASES_RENEW:       'leases-renew',

  // Payments
  PAYMENTS_LIST:      'payments-list',
  PAYMENTS_CREATE:    'payments-create',
  PAYMENTS_VIEW:      'payments-view',
  PAYMENTS_DELETE:    'payments-delete',
  PAYMENTS_VERIFY:    'payments-verify',

  // Maintenance
  MAINTENANCE_LIST:          'maintenance-list',
  MAINTENANCE_CREATE:        'maintenance-create',
  MAINTENANCE_VIEW:          'maintenance-view',
  MAINTENANCE_EDIT:          'maintenance-edit',
  MAINTENANCE_DELETE:        'maintenance-delete',
  MAINTENANCE_ASSIGN:        'maintenance-assign',
  MAINTENANCE_UPDATE_STATUS: 'maintenance-update-status',

  // Documents
  DOCUMENTS_LIST:     'documents-list',
  DOCUMENTS_VIEW:     'documents-view',
  DOCUMENTS_UPLOAD:   'documents-upload',
  DOCUMENTS_DOWNLOAD: 'documents-download',
  DOCUMENTS_DELETE:   'documents-delete',

  // Misc
  REPORTS_VIEW:       'reports-view',
  SETTINGS_MANAGE:    'settings-manage',
  DASHBOARD_VIEW:     'dashboard-view',
  AUDIT_LOGS_VIEW:    'audit-logs-view',
}

// ── Role name constants ───────────────────────────────────────────────────────
export const ROLES = {
  SUPER_ADMIN:        'super-admin',
  ADMIN:              'admin',
  PROPERTY_MANAGER:   'property-manager',
  LANDLORD:           'landlord',
  TENANT:             'tenant',
  MAINTENANCE_STAFF:  'maintenance-staff',
}

// ── Default dashboard per role ───────────────────────────────────────────────
export const ROLE_DASHBOARD_MAP = {
  'super-admin':       '/dashboard/admin',
  'admin':             '/dashboard/admin',
  'property-manager':  '/dashboard/admin',
  'landlord':          '/dashboard/landlord',
  'tenant':            '/dashboard/tenant',
  'maintenance-staff': '/dashboard/maintenance',
}

// ── Helper functions ─────────────────────────────────────────────────────────

/**
 * Check if the user has a specific permission.
 * @param {string[]} userPermissions
 * @param {string}   permission
 */
export function canAccess(userPermissions = [], permission) {
  return Array.isArray(userPermissions) && userPermissions.includes(permission)
}

/**
 * Check if the user has a specific role.
 * @param {string[]} userRoles
 * @param {string}   role
 */
export function hasRole(userRoles = [], role) {
  return Array.isArray(userRoles) && userRoles.includes(role)
}

/**
 * Check if the user has at least one of the given roles.
 * @param {string[]} userRoles
 * @param {string[]} rolesArray
 */
export function hasAnyRole(userRoles = [], rolesArray = []) {
  return Array.isArray(userRoles) && rolesArray.some((r) => userRoles.includes(r))
}

/**
 * Get the default dashboard path for a user based on their roles.
 * Falls back to '/dashboard/admin' when no role matches.
 * @param {string[]} roles
 */
export function getDefaultDashboard(roles = []) {
  for (const role of roles) {
    if (ROLE_DASHBOARD_MAP[role]) return ROLE_DASHBOARD_MAP[role]
  }
  return '/dashboard/admin'
}
