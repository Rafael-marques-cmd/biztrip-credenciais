import { Navigate, Outlet, useLocation } from 'react-router'
import { session } from '@/lib/session'

export function RequireAuth() {
  const { pathname, search } = useLocation()

  return session.get() ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname + search }} />
}
