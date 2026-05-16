import { Navigate, Outlet } from 'react-router-dom';
import type { Rol } from '@conjuntos/shared';
import { Spinner } from '@/components/ui/primitives';
import { useAuth } from './auth-context';

export function ProtectedRoute({ roles }: { roles?: Rol[] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.rol)) {
    return <Navigate to="/app" replace />;
  }
  return <Outlet />;
}
