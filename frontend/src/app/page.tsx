'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { applicationAPI } from '@/lib/api';
import {
  ArrowRight, FileText, Shield, TrendingUp, Clock, LayoutDashboard,
  Zap, CheckCircle2, ArrowUpRight,
} from 'lucide-react';

const statusConfig: Record<string, { label: string; color: string }> = {
  APPLIED: { label: 'Applied', color: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20' },
  SANCTIONED: { label: 'Sanctioned', color: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20' },
  REJECTED: { label: 'Rejected', color: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20' },
  DISBURSED: { label: 'Disbursed', color: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20' },
  CLOSED: { label: 'Closed', color: 'bg-gray-50 text-gray-600 ring-1 ring-inset ring-gray-500/20' },
};

export default function HomePage() {
  const { user, loading } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);

  useEffect(() => {
    if (user?.role === 'borrower') {
      applicationAPI.getMyApplications().then((res) => setApplications(res.data)).catch(() => {});
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner h-10 w-10" />
      </div>
    );
  }

  /* ─── Guest Landing ─── */
  if (!user) {
    return (
      <div className="animate-fade-in">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary-50/60 via-white to-white" />
          <div className="relative page-container pt-20 pb-24 sm:pt-28 sm:pb-32">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-50 text-primary-700 text-sm font-medium mb-8 ring-1 ring-inset ring-primary-200">
                <Zap size={14} />
                Fast, secure loan approvals
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight text-balance">
                Get Your Loan{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-primary-400">
                  Approved Fast
                </span>
              </h1>
              <p className="mt-6 text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto text-balance">
                Apply for loans seamlessly with our digital platform. Quick eligibility checks,
                transparent processing, and real-time tracking — all in one place.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3 mt-10">
                <Link href="/register" className="btn-primary px-8 py-3 text-base shadow-lg shadow-primary-600/20">
                  Get Started <ArrowRight size={18} />
                </Link>
                <Link href="/login" className="btn-secondary px-8 py-3 text-base">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="page-container pb-24">
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: FileText, color: 'bg-primary-50 text-primary-600', title: 'Easy Application', desc: 'Simple 3-step form with instant BRE eligibility verification and live loan calculation.' },
              { icon: Shield, color: 'bg-emerald-50 text-emerald-600', title: 'Secure Processing', desc: 'JWT authentication with role-based access control at every layer of the system.' },
              { icon: TrendingUp, color: 'bg-violet-50 text-violet-600', title: 'Track Progress', desc: 'Real-time status updates from application through sanction, disbursement, to closure.' },
            ].map((f) => (
              <div key={f.title} className="card-hover p-6 group">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                  <f.icon size={22} />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1.5">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Process steps */}
        <section className="page-container pb-24">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-gray-900">How It Works</h2>
            <p className="text-gray-500 mt-2">Four simple steps to your loan</p>
          </div>
          <div className="grid sm:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Sign Up', desc: 'Create your account in seconds' },
              { step: '02', title: 'Fill Details', desc: 'Personal info & eligibility check' },
              { step: '03', title: 'Upload & Configure', desc: 'Salary slip + loan amount' },
              { step: '04', title: 'Get Funded', desc: 'Application reviewed & disbursed' },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary-600 text-white text-sm font-bold flex items-center justify-center mx-auto mb-4">
                  {s.step}
                </div>
                <h3 className="text-sm font-semibold text-gray-900 mb-1">{s.title}</h3>
                <p className="text-xs text-gray-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  /* ─── Borrower Home ─── */
  if (user.role === 'borrower') {
    return (
      <div className="page-container py-10 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user.name}</h1>
            <p className="text-gray-500 mt-1">Manage your loan applications</p>
          </div>
          <Link href="/apply" className="btn-primary">
            <FileText size={16} /> New Application
          </Link>
        </div>

        {applications.length === 0 ? (
          <div className="card empty-state">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-5">
              <Clock size={28} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No applications yet</h3>
            <p className="text-sm text-gray-500 mb-8 max-w-sm mx-auto">
              Start your loan journey by creating a new application. It only takes a few minutes.
            </p>
            <Link href="/apply" className="btn-primary">
              Apply Now <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {applications.map((app: any) => {
              const st = statusConfig[app.status] || statusConfig.APPLIED;
              return (
                <Link
                  key={app._id}
                  href="/my-applications"
                  className="card-hover p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <h3 className="text-sm font-semibold text-gray-900">
                        Loan #{app._id.slice(-6).toUpperCase()}
                      </h3>
                      <span className={`badge ${st.color}`}>{st.label}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-500">
                      <span>&#8377;{app.loanAmount?.toLocaleString()}</span>
                      <span>{app.tenure} days</span>
                      <span>Repayment: &#8377;{app.totalRepayment?.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400 group-hover:text-primary-600 transition-colors shrink-0">
                    {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    <ArrowUpRight size={14} />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  /* ─── Executive / Admin Home ─── */
  return (
    <div className="page-container py-10 animate-fade-in">
      <div className="card p-8 sm:p-12 max-w-xl">
        <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center mb-5">
          <LayoutDashboard size={24} className="text-primary-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome, {user.name}</h1>
        <p className="text-gray-500 mb-6">
          You are signed in as <span className="font-semibold text-gray-700 capitalize">{user.role}</span>. Head to the dashboard to manage operations.
        </p>
        <Link
          href={user.role === 'admin' ? '/dashboard/sales' : `/dashboard/${user.role}`}
          className="btn-primary"
        >
          <LayoutDashboard size={16} /> Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
