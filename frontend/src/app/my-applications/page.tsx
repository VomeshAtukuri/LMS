'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { applicationAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { FileText, Clock, CheckCircle, XCircle, Banknote, Archive } from 'lucide-react';

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  APPLIED: { label: 'Applied', color: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20', icon: Clock },
  SANCTIONED: { label: 'Sanctioned', color: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20', icon: CheckCircle },
  REJECTED: { label: 'Rejected', color: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20', icon: XCircle },
  DISBURSED: { label: 'Disbursed', color: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20', icon: Banknote },
  CLOSED: { label: 'Closed', color: 'bg-gray-50 text-gray-600 ring-1 ring-inset ring-gray-500/20', icon: Archive },
};

export default function MyApplicationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'borrower')) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && user.role === 'borrower') {
      fetchApplications();
    }
  }, [user]);

  const fetchApplications = async () => {
    try {
      const res = await applicationAPI.getMyApplications();
      setApplications(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner h-10 w-10" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">My Applications</h1>
          <p className="text-sm text-gray-500 mt-1">Track the status of your loan applications</p>
        </div>
        <Link href="/apply" className="btn-primary">
          <FileText size={16} /> New Application
        </Link>
      </div>

      {applications.length === 0 ? (
        <div className="card empty-state">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-5">
            <FileText size={28} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No applications yet</h3>
          <p className="text-sm text-gray-500 mb-8 max-w-sm mx-auto">
            You haven&apos;t applied for any loans yet. Get started in just a few minutes.
          </p>
          <Link href="/apply" className="btn-primary">Apply for a Loan</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const status = statusConfig[app.status] || statusConfig.APPLIED;
            const StatusIcon = status.icon;

            return (
              <div key={app._id} className="card-hover p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900">{app.personalDetails?.fullName}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Applied {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <span className={`badge shrink-0 ${status.color}`}>
                    <StatusIcon size={11} />
                    {status.label}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <p className="text-gray-500 mb-0.5">Loan Amount</p>
                    <p className="font-semibold text-gray-900 tabular-nums">&#8377;{app.loanAmount?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-0.5">Tenure</p>
                    <p className="font-semibold text-gray-900 tabular-nums">{app.tenure} days</p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-0.5">Interest</p>
                    <p className="font-semibold text-gray-900 tabular-nums">&#8377;{app.totalInterest?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-0.5">Total Repayment</p>
                    <p className="font-semibold text-emerald-700 tabular-nums">&#8377;{app.totalRepayment?.toLocaleString()}</p>
                  </div>
                </div>

                {app.status === 'REJECTED' && app.rejectionReason && (
                  <div className="mt-4 bg-red-50 border border-red-100 rounded-xl p-3">
                    <p className="text-xs text-red-700">
                      <strong>Reason:</strong> {app.rejectionReason}
                    </p>
                  </div>
                )}

                {app.status === 'DISBURSED' && (
                  <div className="mt-4 bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-emerald-700">Paid: <strong className="tabular-nums">&#8377;{(app.totalPaid || 0).toLocaleString()}</strong></span>
                      <span className="text-emerald-700">Remaining: <strong className="tabular-nums">&#8377;{((app.totalRepayment || 0) - (app.totalPaid || 0)).toLocaleString()}</strong></span>
                    </div>
                    <div className="w-full bg-emerald-200 rounded-full h-1.5">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(((app.totalPaid || 0) / (app.totalRepayment || 1)) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                {app.status === 'CLOSED' && (
                  <div className="mt-4 bg-gray-50 border border-gray-100 rounded-xl p-3 flex items-center gap-2">
                    <CheckCircle size={14} className="text-gray-500" />
                    <p className="text-xs text-gray-600 font-medium">Loan fully repaid and closed</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
