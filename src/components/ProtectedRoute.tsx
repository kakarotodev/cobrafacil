import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function Spinner() {
  return <div className="grid min-h-screen place-items-center"><Loader2 className="animate-spin text-brand-400" size={32} /></div>;
}

// A checagem aqui é só de interface; a segurança real está no RLS do banco.
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner />;
  if (!session) return <Navigate to="/entrar" replace state={{ from: loc.pathname }} />;
  return <>{children}</>;
}
