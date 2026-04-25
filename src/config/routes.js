// ── All frontend route path constants ────────────────────────────────────────
// Import this everywhere instead of hardcoding strings in components.

export const ROUTES = {
  AUTH: {
    LOGIN:    '/login',
    REGISTER: '/register',
  },

  DASHBOARD: {
    ADMIN:       '/dashboard/admin',
    LANDLORD:    '/dashboard/landlord',
    TENANT:      '/dashboard/tenant',
    MAINTENANCE: '/dashboard/maintenance',
  },

  USERS: {
    LIST:   '/users',
    CREATE: '/users/create',
    EDIT:   (id) => `/users/${id}/edit`,
    DETAIL: (id) => `/users/${id}`,
  },

  PROPERTIES: {
    LIST:   '/properties',
    CREATE: '/properties/create',
    EDIT:   (id) => `/properties/${id}/edit`,
    DETAIL: (id) => `/properties/${id}`,
    UNITS:  (id) => `/properties/${id}/units`,
  },

  UNITS: {
    AVAILABLE: '/units/available',
    DETAIL:    (id)  => `/units/${id}`,
    CREATE:    (pid) => `/properties/${pid}/units/create`,
    EDIT:      (id)  => `/units/${id}/edit`,
  },

  TENANTS: {
    LIST:   '/tenants',
    CREATE: '/tenants/create',
    EDIT:   (id) => `/tenants/${id}/edit`,
    DETAIL: (id) => `/tenants/${id}`,
  },

  LEASES: {
    LIST:   '/leases',
    CREATE: '/leases/create',
    EDIT:   (id) => `/leases/${id}/edit`,
    DETAIL: (id) => `/leases/${id}`,
  },

  PAYMENTS: {
    LIST:   '/payments',
    CREATE: '/payments/create',
    DETAIL: (id) => `/payments/${id}`,
  },

  MAINTENANCE: {
    LIST:   '/maintenance',
    CREATE: '/maintenance/create',
    DETAIL: (id) => `/maintenance/${id}`,
  },

  DOCUMENTS: {
    LIST: '/documents',
  },

  ROLES: {
    LIST:   '/roles',
    CREATE: '/roles/create',
    DETAIL: (id) => `/roles/${id}`,
  },

  REPORTS: {
    DASHBOARD:   '/reports',
    OCCUPANCY:   '/reports/occupancy',
    REVENUE:     '/reports/revenue',
    MAINTENANCE: '/reports/maintenance',
    TENANT:      '/reports/tenant',
    COLLECTION:  '/reports/collection',
  },

  NOTIFICATIONS: {
    LIST: '/notifications',
  },

  SETTINGS: {
    SYSTEM:  '/settings/system',
    PROFILE: '/settings/profile',
  },

  SEARCH: {
    INDEX: '/search',
    GLOBAL: '/search',
  },

  PORTAL: {
    TENANT:   '/portal/tenant',
    TENANT_LEASE:          '/portal/tenant/lease',
    TENANT_PAYMENTS:       '/portal/tenant/payments',
    TENANT_MAINTENANCE:    '/portal/tenant/maintenance',
    TENANT_DOCUMENTS:      '/portal/tenant/documents',
    TENANT_NOTIFICATIONS:  '/portal/tenant/notifications',
    TENANT_PROFILE:        '/portal/tenant/profile',
    LANDLORD: '/portal/landlord',
    LANDLORD_PROPERTIES:   '/portal/landlord/properties',
    LANDLORD_TENANTS:      '/portal/landlord/tenants',
    LANDLORD_LEASES:       '/portal/landlord/leases',
    LANDLORD_REVENUE:      '/portal/landlord/revenue',
    LANDLORD_MAINTENANCE:  '/portal/landlord/maintenance',
    LANDLORD_REPORTS:      '/portal/landlord/reports',
  },

  ERRORS: {
    NOT_FOUND:    '/404',
    UNAUTHORIZED: '/unauthorized',
    SERVER_ERROR: '/500',
  },
}

export default ROUTES
