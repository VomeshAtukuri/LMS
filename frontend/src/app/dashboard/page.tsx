'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function DashboardIndex() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'admin' || user.role === 'sales') {
        router.replace('/dashboard/sales');
      } else if (user.role === 'sanction') {
        router.replace('/dashboard/sanction');
      } else if (user.role === 'disbursement') {
        router.replace('/dashboard/disbursement');
      } else if (user.role === 'collection') {
        router.replace('/dashboard/collection');
      } else {
        router.replace('/');
      }
    }
  }, [user, loading, router]);

  return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
    </div>
  );
}
