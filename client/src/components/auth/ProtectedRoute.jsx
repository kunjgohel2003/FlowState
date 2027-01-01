import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FlowStateLoader } from '../ui/FlowStateLoader';

export function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <FlowStateLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

