'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LogOut, LayoutDashboard, FileText, Home, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getDashboardLink = () => {
    if (!user) return null;
    const role = user.role;
    if (role === 'borrower') return null;
    if (role === 'admin') return '/dashboard/sales';
    return `/dashboard/${role}`;
  };

  const dashboardLink = getDashboardLink();

  if (loading) {
    return (
      <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-200/80 sticky top-0 z-50" aria-label="Main navigation">
        <div className="page-container">
          <div className="flex justify-between h-16 items-center">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-sm tracking-tight">LF</span>
              </div>
              <span className="font-bold text-lg text-gray-900 tracking-tight">LoanFlow</span>
            </Link>
            <div className="h-8 w-44 bg-gray-100 rounded-xl animate-pulse" />
          </div>
        </div>
      </nav>
    );
  }

  const navLinkClass = (href: string) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      pathname === href
        ? 'text-primary-700 bg-primary-50'
        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
    }`;

  const links = (
    <>
      <Link href="/" className={navLinkClass('/')} onClick={() => setMobileOpen(false)}>
        <Home size={16} />
        Home
      </Link>

      {user?.role === 'borrower' && (
        <>
          <Link href="/apply" className={navLinkClass('/apply')} onClick={() => setMobileOpen(false)}>
            <FileText size={16} />
            Apply
          </Link>
          <Link href="/my-applications" className={navLinkClass('/my-applications')} onClick={() => setMobileOpen(false)}>
            <LayoutDashboard size={16} />
            My Loans
          </Link>
        </>
      )}

      {dashboardLink && (
        <Link href={dashboardLink} className={navLinkClass(dashboardLink)} onClick={() => setMobileOpen(false)}>
          <LayoutDashboard size={16} />
          Dashboard
        </Link>
      )}
    </>
  );

  return (
    <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-200/80 sticky top-0 z-50" role="navigation" aria-label="Main navigation">
      <div className="page-container">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm tracking-tight">LF</span>
            </div>
            <span className="font-bold text-lg text-gray-900 tracking-tight">LoanFlow</span>
          </Link>

          {/* Desktop Nav */}
          {user && (
            <div className="hidden md:flex items-center gap-1">
              {links}
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden sm:flex items-center gap-3 ml-2 pl-4 border-l border-gray-200">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 leading-tight">{user.name}</p>
                    <p className="text-xs text-gray-500 capitalize leading-tight mt-0.5">{user.role}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                    title="Logout"
                    aria-label="Sign out"
                  >
                    <LogOut size={18} />
                  </button>
                </div>

                {/* Mobile menu button */}
                <button
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                  aria-label="Toggle menu"
                  aria-expanded={mobileOpen}
                >
                  {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-ghost text-sm">
                  Sign In
                </Link>
                <Link href="/register" className="btn-primary text-sm">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile dropdown */}
        {user && mobileOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-gray-100 animate-slide-down">
            <div className="flex flex-col gap-1">
              {links}
            </div>
            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
