import { Navigate, useLocation } from 'react-router-dom'
import useAuthStore from '../store/authStore'

export function ProtectedRoute({ children, role }) {
  const { user, token } = useAuthStore()
  const location = useLocation()

  if (!token) return <Navigate to="/login" state={{ from: location }} replace />
  if (role === 'instructor' && !['instructor', 'admin'].includes(user?.role))
    return <Navigate to="/" replace />
  if (role === 'admin' && user?.role !== 'admin')
    return <Navigate to="/" replace />

  return children
}

export default ProtectedRoute
