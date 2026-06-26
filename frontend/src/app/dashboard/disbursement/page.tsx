'use client';

import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { Banknote, CheckCircle, Inbox, Loader2 } from 'lucide-react';

export default function DisbursementPage() {
  const [data, setData] = useState<any>({ pending: [], disbursed: [] });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await dashboardAPI.getDisbursement();
      setData(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load disbursement data');
    } finally {
      setLoading(false);
    }
  };

  const handleDisburse = async (id: string) => {
    setActionLoading(id);
    try {
      await dashboardAPI.disburse(id);
      toast.success('Loan disbursed successfully');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to disburse');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="spinner h-9 w-9" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="stat-card">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
            <Banknote size={20} className="text-amber-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Awaiting</p>
            <p className="text-2xl font-bold text-gray-900 tabular-nums">{data.pending.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
            <CheckCircle size={20} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Disbursed</p>
            <p className="text-2xl font-bold text-gray-900 tabular-nums">{data.disbursed.length}</p>
          </div>
        </div>
      </div>

      {/* Pending */}
      <div className="card">
        <div className="section-header flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Ready to Disburse</h2>
          {data.pending.length > 0 && (
            <span className="badge bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20">{data.pending.length}</span>
          )}
        </div>
        {data.pending.length === 0 ? (
          <div className="empty-state">
            <Inbox size={32} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">No loans awaiting disbursement</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.pending.map((app: any) => (
              <div key={app._id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-gray-50/40 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{app.personalDetails?.fullName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    &#8377;{app.loanAmount?.toLocaleString()} &middot; {app.tenure} days &middot; Repayment: &#8377;{app.totalRepayment?.toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDisburse(app._id)}
                  disabled={actionLoading === app._id}
                  className="btn-primary bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-600 text-xs px-3.5 py-1.5 shrink-0"
                >
                  {actionLoading === app._id ? <Loader2 size={12} className="animate-spin" /> : <Banknote size={13} />} Disburse
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Disbursed */}
      {data.disbursed.length > 0 && (
        <div className="card">
          <div className="section-header">
            <h2 className="text-sm font-semibold text-gray-900">Already Disbursed</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {data.disbursed.map((app: any) => (
              <div key={app._id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-gray-50/40 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">{app.personalDetails?.fullName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    &#8377;{app.loanAmount?.toLocaleString()} &middot; {app.tenure} days
                  </p>
                </div>
                <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 shrink-0">
                  DISBURSED
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
