'use client';

import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { Users, UserCheck, Inbox } from 'lucide-react';

export default function SalesPage() {
  const [data, setData] = useState<any>({ leads: [], applicants: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await dashboardAPI.getSales();
      setData(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load sales data');
    } finally {
      setLoading(false);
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
            <Users size={20} className="text-amber-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Leads</p>
            <p className="text-2xl font-bold text-gray-900 tabular-nums">{data.leads.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
            <UserCheck size={20} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Applied</p>
            <p className="text-2xl font-bold text-gray-900 tabular-nums">{data.applicants.length}</p>
          </div>
        </div>
      </div>

      {/* Leads List */}
      <div className="card">
        <div className="section-header">
          <h2 className="text-sm font-semibold text-gray-900">Leads — Registered but not applied</h2>
        </div>
        {data.leads.length === 0 ? (
          <div className="empty-state">
            <Inbox size={32} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">No leads at the moment</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.leads.map((lead: any) => (
              <div key={lead._id} className="px-6 py-3.5 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900">{lead.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{lead.email}</p>
                </div>
                <span className="text-xs text-gray-400 tabular-nums shrink-0">
                  {new Date(lead.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
