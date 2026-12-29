import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="py-20 text-center text-gray-500">لوڈ ہو رہا ہے…</div>;
  }
  if (!user) return <Navigate to="/signin" replace />;
  return <Outlet />;
}
