import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import { LoadError } from '../ui/LoadError.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';

export function ProtectedRoute() {
  const { user, isPending, error, retry } = useAuth();
  const location = useLocation();
  if (isPending) return <div className="p-6"><Skeleton /></div>;
  if (error && !user) return <div className="p-6"><LoadError error={error} onRetry={retry} /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function OwnerRoute() {
  const { isOwner } = useAuth();
  return isOwner ? <Outlet /> : <Navigate to="/sarees" replace />;
}
