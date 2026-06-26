'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Users, CheckSquare, Banknote, Receipt } from 'lucide-react';

const modules = [
  { label: 'Sales', href: '/dashboard/sales', icon: Users, roles: ['admin', 'sales'] },
  { label: 'Sanction', href: '/dashboard/sanction', icon: CheckSquare, roles: ['admin', 'sanction'] },
  { label: 'Disbursement', href: '/dashboard/disbursement', icon: Banknote, roles: ['admin', 'disbursement'] },
  { label: 'Collection', href: '/dashboard/collection', icon: Receipt, roles: ['admin', 'collection'] },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role === 'borrower')) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner h-10 w-10" />
      </div>
    );
  }

  if (!user || user.role === 'borrower') return null;

  const visibleModules = modules.filter((m) => m.roles.includes(user.role));

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Operations Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Manage loan lifecycle as <span className="font-medium text-gray-700 capitalize">{user.role}</span></p>
      </div>

      {/* Module Tabs */}
      <nav className="flex gap-1 mb-8 pb-px border-b border-gray-200 overflow-x-auto" role="tablist" aria-label="Dashboard modules">
        {visibleModules.map((mod) => {
          const Icon = mod.icon;
          const active = pathname === mod.href;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              role="tab"
              aria-selected={active}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-xl border-b-2 transition-all whitespace-nowrap ${
                active
                  ? 'border-primary-600 text-primary-700 bg-primary-50/80'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon size={16} />
              {mod.label}
            </Link>
          );
        })}
      </nav>

      <div className="animate-slide-up">{children}</div>
    </div>
  );
}
