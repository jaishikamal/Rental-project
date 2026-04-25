import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'

import AppLayout from '@/components/layout/AppLayout'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import { ROLES } from '@/config/permissions'

// ── Auth pages (small — eager-load only these two) ───────────────────────────
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'

// ── Error / static pages ─────────────────────────────────────────────────────
const NotFound      = lazy(() => import('@/pages/errors/NotFound'))
const Unauthorized  = lazy(() => import('@/pages/errors/Unauthorized'))
const ServerError   = lazy(() => import('@/pages/errors/ServerError'))

// ── Dashboards ────────────────────────────────────────────────────────────────
const AdminDashboard       = lazy(() => import('@/pages/dashboard/AdminDashboard'))
const LandlordDashboard    = lazy(() => import('@/pages/dashboard/LandlordDashboard'))
const TenantDashboard      = lazy(() => import('@/pages/dashboard/TenantDashboard'))
const MaintenanceDashboard = lazy(() => import('@/pages/dashboard/MaintenanceDashboard'))

// ── Users ─────────────────────────────────────────────────────────────────────
const UserList   = lazy(() => import('@/pages/users/UserList'))
const UserForm   = lazy(() => import('@/pages/users/UserForm'))
const UserDetail = lazy(() => import('@/pages/users/UserDetail'))

// ── Properties ────────────────────────────────────────────────────────────────
const PropertyList   = lazy(() => import('@/pages/properties/PropertyList'))
const PropertyForm   = lazy(() => import('@/pages/properties/PropertyForm'))
const PropertyDetail = lazy(() => import('@/pages/properties/PropertyDetail'))
const PropertyUnits  = lazy(() => import('@/pages/properties/PropertyUnits'))

// ── Units ─────────────────────────────────────────────────────────────────────
const UnitAvailable = lazy(() => import('@/pages/units/UnitAvailable'))
const UnitDetail    = lazy(() => import('@/pages/units/UnitDetail'))
const UnitForm      = lazy(() => import('@/pages/units/UnitForm'))

// ── Tenants ───────────────────────────────────────────────────────────────────
const TenantList   = lazy(() => import('@/pages/tenants/TenantList'))
const TenantForm   = lazy(() => import('@/pages/tenants/TenantForm'))
const TenantDetail = lazy(() => import('@/pages/tenants/TenantDetail'))

// ── Leases ────────────────────────────────────────────────────────────────────
const LeaseList   = lazy(() => import('@/pages/leases/LeaseList'))
const LeaseForm   = lazy(() => import('@/pages/leases/LeaseForm'))
const LeaseDetail = lazy(() => import('@/pages/leases/LeaseDetail'))

// ── Payments ──────────────────────────────────────────────────────────────────
const PaymentList   = lazy(() => import('@/pages/payments/PaymentList'))
const PaymentForm   = lazy(() => import('@/pages/payments/PaymentForm'))
const PaymentDetail = lazy(() => import('@/pages/payments/PaymentDetail'))

// ── Maintenance ───────────────────────────────────────────────────────────────
const MaintenanceList   = lazy(() => import('@/pages/maintenance/MaintenanceList'))
const MaintenanceForm   = lazy(() => import('@/pages/maintenance/MaintenanceForm'))
const MaintenanceDetail = lazy(() => import('@/pages/maintenance/MaintenanceDetail'))

// ── Documents ─────────────────────────────────────────────────────────────────
const DocumentList = lazy(() => import('@/pages/documents/DocumentList'))

const RoleList   = lazy(() => import('@/pages/roles/RoleList'))
const RoleDetail = lazy(() => import('@/pages/roles/RoleDetail'))

// ── Notifications ─────────────────────────────────────────────────────────────
const NotificationList = lazy(() => import('@/pages/notifications/NotificationList'))

// ── Reports ───────────────────────────────────────────────────────────────────
const ReportsDashboard  = lazy(() => import('@/pages/reports/ReportsDashboard'))
const OccupancyReport   = lazy(() => import('@/pages/reports/OccupancyReport'))
const RevenueReport     = lazy(() => import('@/pages/reports/RevenueReport'))
const MaintenanceReport = lazy(() => import('@/pages/reports/MaintenanceReport'))
const TenantReport      = lazy(() => import('@/pages/reports/TenantReport'))
const CollectionReport  = lazy(() => import('@/pages/reports/CollectionReport'))

// ── Settings ──────────────────────────────────────────────────────────────────
const SystemSettings = lazy(() => import('@/pages/settings/SystemSettings'))
const UserSettings   = lazy(() => import('@/pages/settings/UserSettings'))

// ── Search ────────────────────────────────────────────────────────────────────
const SearchResults = lazy(() => import('@/pages/search/SearchResults'))

// ── Portals ───────────────────────────────────────────────────────────────────
import TenantPortalLayout   from '@/components/layout/TenantPortalLayout'
import LandlordPortalLayout from '@/components/layout/LandlordPortalLayout'

const TenantPortalHome         = lazy(() => import('@/pages/portal/tenant/TenantPortalHome'))
const TenantMyLease            = lazy(() => import('@/pages/portal/tenant/TenantMyLease'))
const TenantMyPayments         = lazy(() => import('@/pages/portal/tenant/TenantMyPayments'))
const TenantMyMaintenance      = lazy(() => import('@/pages/portal/tenant/TenantMyMaintenance'))
const TenantMyDocuments        = lazy(() => import('@/pages/portal/tenant/TenantMyDocuments'))
const TenantPortalNotifications = lazy(() => import('@/pages/portal/tenant/TenantPortalNotifications'))
const TenantProfile            = lazy(() => import('@/pages/portal/tenant/TenantProfile'))

const LandlordPortalHome    = lazy(() => import('@/pages/portal/landlord/LandlordPortalHome'))
const LandlordMyProperties  = lazy(() => import('@/pages/portal/landlord/LandlordMyProperties'))
const LandlordMyTenants     = lazy(() => import('@/pages/portal/landlord/LandlordMyTenants'))
const LandlordMyLeases      = lazy(() => import('@/pages/portal/landlord/LandlordMyLeases'))
const LandlordMyRevenue     = lazy(() => import('@/pages/portal/landlord/LandlordMyRevenue'))
const LandlordMaintenance   = lazy(() => import('@/pages/portal/landlord/LandlordMaintenance'))
const LandlordReports       = lazy(() => import('@/pages/portal/landlord/LandlordReports'))

// ── Helper: wrap element in ProtectedRoute ───────────────────────────────────
function protect(element, opts = {}) {
  return <ProtectedRoute {...opts}>{element}</ProtectedRoute>
}

// ── Router ────────────────────────────────────────────────────────────────────
const router = createBrowserRouter([
  // Root redirect
  { index: true, path: '/', element: <Navigate to="/login" replace /> },

  // Auth (public)
  { path: '/login',    element: <Login /> },
  { path: '/register', element: <Register /> },

  // Error pages (public)
  { path: '/404',          element: <NotFound /> },
  { path: '/unauthorized', element: <Unauthorized /> },
  { path: '/500',          element: <ServerError /> },

  // Protected app shell
  {
    element: protect(<AppLayout />),
    children: [
      // ── Dashboards
      {
        path: '/dashboard/admin',
        element: protect(<AdminDashboard />, {
          requiredRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PROPERTY_MANAGER],
        }),
      },
      {
        path: '/dashboard/landlord',
        element: protect(<LandlordDashboard />, { requiredRoles: [ROLES.LANDLORD] }),
      },
      {
        path: '/dashboard/tenant',
        element: protect(<TenantDashboard />, { requiredRoles: [ROLES.TENANT] }),
      },
      {
        path: '/dashboard/maintenance',
        element: protect(<MaintenanceDashboard />, { requiredRoles: [ROLES.MAINTENANCE_STAFF] }),
      },

      // ── Users
      { path: '/users',        element: protect(<UserList />,   { requiredPermission: 'users-list' }) },
      { path: '/users/create', element: protect(<UserForm />,   { requiredPermission: 'users-create' }) },
      { path: '/users/:id',    element: protect(<UserDetail />, { requiredPermission: 'users-view' }) },
      { path: '/users/:id/edit', element: protect(<UserForm />, { requiredPermission: 'users-edit' }) },

      // ── Properties
      { path: '/properties',        element: protect(<PropertyList />,   { requiredPermission: 'properties-list' }) },
      { path: '/properties/create', element: protect(<PropertyForm />,   { requiredPermission: 'properties-create' }) },
      { path: '/properties/:id',    element: protect(<PropertyDetail />, { requiredPermission: 'properties-view' }) },
      { path: '/properties/:id/edit',  element: protect(<PropertyForm />,  { requiredPermission: 'properties-edit' }) },
      { path: '/properties/:id/units', element: protect(<PropertyUnits />, { requiredPermission: 'properties-view' }) },

      // ── Units
      { path: '/units/available',             element: protect(<UnitAvailable />) },
      { path: '/units/:id',                   element: protect(<UnitDetail />, { requiredPermission: 'units-view' }) },
      { path: '/units/:id/edit',              element: protect(<UnitForm />,   { requiredPermission: 'units-edit' }) },
      { path: '/properties/:pid/units/create', element: protect(<UnitForm />,  { requiredPermission: 'units-create' }) },

      // ── Tenants
      { path: '/tenants',        element: protect(<TenantList />,   { requiredPermission: 'tenants-list' }) },
      { path: '/tenants/create', element: protect(<TenantForm />,   { requiredPermission: 'tenants-create' }) },
      { path: '/tenants/:id',    element: protect(<TenantDetail />, { requiredPermission: 'tenants-view' }) },
      { path: '/tenants/:id/edit', element: protect(<TenantForm />, { requiredPermission: 'tenants-edit' }) },

      // ── Leases
      { path: '/leases',        element: protect(<LeaseList />,   { requiredPermission: 'leases-list' }) },
      { path: '/leases/create', element: protect(<LeaseForm />,   { requiredPermission: 'leases-create' }) },
      { path: '/leases/:id',    element: protect(<LeaseDetail />, { requiredPermission: 'leases-view' }) },
      { path: '/leases/:id/edit', element: protect(<LeaseForm />, { requiredPermission: 'leases-edit' }) },

      // ── Payments
      { path: '/payments',        element: protect(<PaymentList />,   { requiredPermission: 'payments-list' }) },
      { path: '/payments/create', element: protect(<PaymentForm />,   { requiredPermission: 'payments-create' }) },
      { path: '/payments/:id',    element: protect(<PaymentDetail />, { requiredPermission: 'payments-view' }) },

      // ── Maintenance
      { path: '/maintenance',        element: protect(<MaintenanceList />,   { requiredPermission: 'maintenance-list' }) },
      { path: '/maintenance/create', element: protect(<MaintenanceForm />,   { requiredPermission: 'maintenance-create' }) },
      { path: '/maintenance/:id',    element: protect(<MaintenanceDetail />, { requiredPermission: 'maintenance-view' }) },

      // ── Documents
      { path: '/documents', element: protect(<DocumentList />, { requiredPermission: 'documents-list' }) },

      // ── Roles & Permissions ──────────────────────────────────────────
      { path: '/roles',        element: protect(<RoleList />,   { requiredPermission: 'assign-roles' }) },
      { path: '/roles/create', element: protect(<RoleDetail />, { requiredPermission: 'assign-roles' }) },
      { path: '/roles/:id',    element: protect(<RoleDetail />, { requiredPermission: 'assign-roles' }) },

      // ── Notifications
      { path: '/notifications', element: protect(<NotificationList />) },

      // ── Reports
      { path: '/reports',             element: protect(<ReportsDashboard />,  { requiredPermission: 'reports-view' }) },
      { path: '/reports/occupancy',   element: protect(<OccupancyReport />,   { requiredPermission: 'reports-view' }) },
      { path: '/reports/revenue',     element: protect(<RevenueReport />,     { requiredPermission: 'reports-view' }) },
      { path: '/reports/maintenance', element: protect(<MaintenanceReport />, { requiredPermission: 'reports-view' }) },
      { path: '/reports/tenant',      element: protect(<TenantReport />,      { requiredPermission: 'reports-view' }) },
      { path: '/reports/collection',  element: protect(<CollectionReport />,  { requiredPermission: 'reports-view' }) },

      // ── Settings
      { path: '/settings/system',  element: protect(<SystemSettings />, { requiredPermission: 'settings-manage' }) },
      { path: '/settings/profile', element: protect(<UserSettings />) },

      // ── Search
      { path: '/search', element: protect(<SearchResults />) },


    ],
  },

  // ── Tenant Portal (standalone layout) ──────────────────────────────────
  {
    path: '/portal/tenant',
    element: protect(<TenantPortalLayout />, { requiredRoles: [ROLES.TENANT] }),
    children: [
      { index: true,          element: <TenantPortalHome /> },
      { path: 'lease',        element: <TenantMyLease /> },
      { path: 'payments',     element: <TenantMyPayments /> },
      { path: 'maintenance',  element: <TenantMyMaintenance /> },
      { path: 'documents',    element: <TenantMyDocuments /> },
      { path: 'notifications', element: <TenantPortalNotifications /> },
      { path: 'profile',      element: <TenantProfile /> },
    ],
  },

  // ── Landlord Portal (standalone layout) ────────────────────────────────
  {
    path: '/portal/landlord',
    element: protect(<LandlordPortalLayout />, { requiredRoles: [ROLES.LANDLORD] }),
    children: [
      { index: true,         element: <LandlordPortalHome /> },
      { path: 'properties',  element: <LandlordMyProperties /> },
      { path: 'tenants',     element: <LandlordMyTenants /> },
      { path: 'leases',      element: <LandlordMyLeases /> },
      { path: 'revenue',     element: <LandlordMyRevenue /> },
      { path: 'maintenance', element: <LandlordMaintenance /> },
      { path: 'reports',     element: <LandlordReports /> },
    ],
  },

  // Catch-all
  { path: '*', element: <Navigate to="/404" replace /> },
])

export default router
