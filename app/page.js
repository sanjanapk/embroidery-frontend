'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function RootPage() {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    router.replace(status === 'authenticated' ? '/dashboard' : '/login');
  }, [status, router]);

  return null;
}
