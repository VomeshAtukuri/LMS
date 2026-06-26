'use client';

import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { Receipt, CheckCircle, Inbox, Loader2 } from 'lucide-react';

export default function CollectionPage() {
  const [data, setData] = useState<any>({ active: [], closed: [] });
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [utrNumber, setUtrNumber] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await dashboardAPI.getCollection();
      setData(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load collection data');
    } finally {
      setLoading(false);
    }
  };

  const resetModal = () => {
    setPaymentModal(null);
    setPaymentAmount(0);
    setUtrNumber('');
    setPaymentDate(new Date().toISOString().split('T')[0]);
  };

  const handlePayment = async () => {
    if (!paymentModal || paymentAmount <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    if (!utrNumber.trim()) {
      toast.error('UTR number is required');
      return;
    }
    if (!paymentDate) {
      toast.error('Payment date is required');
      return;
    }
    setActionLoading(true);
    try {
      await dashboardAPI.recordPayment(paymentModal, { utrNumber: utrNumber.trim(), amount: paymentAmount, date: paymentDate });
      toast.success('Payment recorded successfully');
      resetModal();
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to record payment');
    } finally {
      setActionLoading(false);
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
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
            <Receipt size={20} className="text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Active Loans</p>
            <p className="text-2xl font-bold text-gray-900 tabular-nums">{data.active.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
            <CheckCircle size={20} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Closed</p>
            <p className="text-2xl font-bold text-gray-900 tabular-nums">{data.closed.length}</p>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {paymentModal && (
        <div className="modal-overlay" onClick={resetModal}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Record Payment</h3>
            <p className="text-sm text-gray-500 mb-5">Enter the payment details below.</p>
            <div className="space-y-4">
              <div>
                <label htmlFor="utr" className="label">UTR Number</label>
                <input id="utr" type="text" value={utrNumber} onChange={(e) => setUtrNumber(e.target.value)} className="input-field" placeholder="Enter unique UTR number" autoFocus />
              </div>
              <div>
                <label htmlFor="pay-amount" className="label">Amount (&#8377;)</label>
                <input id="pay-amount" type="number" value={paymentAmount} onChange={(e) => setPaymentAmount(Number(e.target.value))} className="input-field" min={1} placeholder="Enter payment amount" />
              </div>
              <div>
                <label htmlFor="pay-date" className="label">Payment Date</label>
                <input id="pay-date" type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className="input-field" />
              </div>
            </div>
            <div className="flex justify-end gap-2.5 mt-6">
              <button onClick={resetModal} className="btn-secondary">Cancel</button>
              <button onClick={handlePayment} disabled={actionLoading} className="btn-primary">
                {actionLoading ? <><Loader2 size={14} className="animate-spin" /> Processing...</> : 'Record Payment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Loans */}
      <div className="card">
        <div className="section-header flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Active Loans</h2>
          {data.active.length > 0 && (
            <span className="badge bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20">{data.active.length}</span>
          )}
        </div>
        {data.active.length === 0 ? (
          <div className="empty-state">
            <Inbox size={32} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">No active loans</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.active.map((app: any) => {
              const paid = app.totalPaid || 0;
              const total = app.totalRepayment || 0;
              const remaining = total - paid;
              const progress = total > 0 ? (paid / total) * 100 : 0;

              return (
                <div key={app._id} className="px-6 py-4 hover:bg-gray-50/40 transition-colors">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{app.personalDetails?.fullName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        &#8377;{app.loanAmount?.toLocaleString()} &middot; {app.tenure} days
                      </p>
                    </div>
                    <button
                      onClick={() => setPaymentModal(app._id)}
                      className="btn-primary text-xs px-3.5 py-1.5 shrink-0"
                    >
                      <Receipt size={13} /> Record Payment
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500 mb-2.5">
                    <span>Repayment: <strong className="text-gray-700 tabular-nums">&#8377;{total.toLocaleString()}</strong></span>
                    <span>Paid: <strong className="text-emerald-600 tabular-nums">&#8377;{paid.toLocaleString()}</strong></span>
                    <span>Remaining: <strong className="text-gray-700 tabular-nums">&#8377;{remaining.toLocaleString()}</strong></span>
                  </div>

                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className="bg-primary-500 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 tabular-nums">{progress.toFixed(1)}% collected</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Closed Loans */}
      {data.closed.length > 0 && (
        <div className="card">
          <div className="section-header">
            <h2 className="text-sm font-semibold text-gray-900">Closed Loans</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {data.closed.map((app: any) => (
              <div key={app._id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-gray-50/40 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">{app.personalDetails?.fullName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">&#8377;{app.loanAmount?.toLocaleString()} — Fully Paid</p>
                </div>
                <span className="badge bg-gray-50 text-gray-600 ring-1 ring-inset ring-gray-500/20 shrink-0">CLOSED</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
