'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ children, requiredRoles }) {
  const router = useRouter();
  const { status, hasRole } = useAuth();

  useEffect(() => {
    if (status !== 'authenticated') {
      router.replace('/login');
    }
  }, [status, router]);

  if (status !== 'authenticated') {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <LoadingSpinner label="Checking your session…" />
      </div>
    );
  }

  if (requiredRoles && !hasRole(requiredRoles)) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-6 text-center">
        <h1 className="text-xl font-bold text-navy-800">You don&apos;t have access to this page</h1>
        <p className="max-w-sm text-sm text-slate-500">
          This section is restricted to specific roles. Contact an administrator if you believe this is a mistake.
        </p>
        <button className="btn-primary mt-2" onClick={() => router.push('/dashboard')}>
          Back to menu
        </button>
      </div>
    );
  }

  return children;
}
