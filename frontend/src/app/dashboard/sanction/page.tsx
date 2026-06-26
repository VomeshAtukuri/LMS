'use client';

import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Clock, Inbox, Loader2 } from 'lucide-react';

const statusBadge: Record<string, string> = {
  APPLIED: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  SANCTIONED: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
  REJECTED: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20',
};

export default function SanctionPage() {
  const [data, setData] = useState<any>({ pending: [], sanctioned: [], rejected: [] });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await dashboardAPI.getSanction();
      setData(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load sanction data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      await dashboardAPI.sanctionAction(id, { action: 'approve' });
      toast.success('Loan approved successfully');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to approve');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!rejectId || !rejectionReason.trim()) {
      toast.error('Rejection reason is required');
      return;
    }
    setActionLoading(rejectId);
    try {
      await dashboardAPI.sanctionAction(rejectId, { action: 'reject', rejectionReason });
      toast.success('Loan rejected');
      setRejectId(null);
      setRejectionReason('');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reject');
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
      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
            <Clock size={18} className="text-amber-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Pending</p>
            <p className="text-2xl font-bold text-gray-900 tabular-nums">{data.pending.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
            <CheckCircle size={18} className="text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Sanctioned</p>
            <p className="text-2xl font-bold text-gray-900 tabular-nums">{data.sanctioned.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center shrink-0">
            <XCircle size={18} className="text-red-500" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Rejected</p>
            <p className="text-2xl font-bold text-gray-900 tabular-nums">{data.rejected.length}</p>
          </div>
        </div>
      </div>

      {/* Rejection Modal */}
      {rejectId && (
        <div className="modal-overlay" onClick={() => { setRejectId(null); setRejectionReason(''); }}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Reject Loan Application</h3>
            <p className="text-sm text-gray-500 mb-5">Provide a reason for rejecting this application.</p>
            <label htmlFor="reject-reason" className="label">Rejection Reason</label>
            <textarea
              id="reject-reason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="input-field min-h-[80px] resize-none"
              rows={3}
              placeholder="e.g. Insufficient documentation..."
              autoFocus
            />
            <div className="flex justify-end gap-2.5 mt-5">
              <button onClick={() => { setRejectId(null); setRejectionReason(''); }} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handleReject} disabled={!!actionLoading || !rejectionReason.trim()} className="btn-danger">
                {actionLoading ? <><Loader2 size={14} className="animate-spin" /> Rejecting...</> : 'Reject Application'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pending Applications */}
      <div className="card">
        <div className="section-header flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Pending Review</h2>
          {data.pending.length > 0 && (
            <span className="badge bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20">{data.pending.length}</span>
          )}
        </div>
        {data.pending.length === 0 ? (
          <div className="empty-state">
            <Inbox size={32} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">No pending applications</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.pending.map((app: any) => (
              <div key={app._id} className="px-6 py-4 hover:bg-gray-50/40 transition-colors">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{app.personalDetails?.fullName}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{app.userId?.email}</p>
                  </div>
                  <span className={`badge shrink-0 ${statusBadge[app.status]}`}>{app.status}</span>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500 mb-3">
                  <span>Amount: <strong className="text-gray-700">&#8377;{app.loanAmount?.toLocaleString()}</strong></span>
                  <span>Tenure: <strong className="text-gray-700">{app.tenure} days</strong></span>
                  <span>Repayment: <strong className="text-gray-700">&#8377;{app.totalRepayment?.toLocaleString()}</strong></span>
                  <span>PAN: <strong className="text-gray-700">{app.personalDetails?.pan}</strong></span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove(app._id)}
                    disabled={actionLoading === app._id}
                    className="btn-primary bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-600 text-xs px-3.5 py-1.5"
                  >
                    {actionLoading === app._id ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={13} />} Approve
                  </button>
                  <button
                    onClick={() => setRejectId(app._id)}
                    disabled={actionLoading === app._id}
                    className="btn-danger text-xs px-3.5 py-1.5"
                  >
                    <XCircle size={13} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Processed History */}
      <div className="card">
        <div className="section-header">
          <h2 className="text-sm font-semibold text-gray-900">Processed Applications</h2>
        </div>
        {[...data.sanctioned, ...data.rejected].length === 0 ? (
          <div className="empty-state">
            <Inbox size={32} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">No processed applications yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {[...data.sanctioned, ...data.rejected].map((app: any) => (
              <div key={app._id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-gray-50/40 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">{app.personalDetails?.fullName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    &#8377;{app.loanAmount?.toLocaleString()} &middot; {app.tenure} days
                    {app.rejectionReason && (
                      <span className="text-red-500"> &middot; {app.rejectionReason}</span>
                    )}
                  </p>
                </div>
                <span className={`badge shrink-0 ${statusBadge[app.status]}`}>{app.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
