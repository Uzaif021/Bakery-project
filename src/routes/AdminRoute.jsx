import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Protects admin routes; unauthenticated admins are redirected to /admin/login with return state. */
export default function AdminRoute({ children }) {
  const { adminUser } = useAuth();
  const location = useLocation();
  if (!adminUser) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }
  return children;
}
