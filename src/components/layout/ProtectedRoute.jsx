import { Suspense } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import useAuthStore from '@/store/authStore'
import { ROUTES } from '@/config/routes'
import PageLoader from './PageLoader'

/**
 * Wraps protected routes.
 *
 * Props:
 *   requiredPermission  – single permission string (optional)
 *   requiredRoles       – array of allowed role slugs (optional, OR logic)
 *   children            – the page element to render
 */
export default function ProtectedRoute({
  children,
  requiredPermission = null,
  requiredRoles = null,
}) {
  const location = useLocation()
  const { isAuthenticated, hasPermission, hasAnyRole } = useAuthStore()

  // 1. Not logged in → redirect to login, preserving intended destination
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.AUTH.LOGIN} state={{ from: location }} replace />
  }

  // 2. Permission guard
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to={ROUTES.ERRORS.UNAUTHORIZED} replace />
  }

  // 3. Role guard (at least one role must match)
  if (requiredRoles && requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
    return <Navigate to={ROUTES.ERRORS.UNAUTHORIZED} replace />
  }

  // 4. Wrap in Suspense to handle React.lazy pages
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}
