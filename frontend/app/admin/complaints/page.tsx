'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { MessageSquareWarning, ArrowLeft, Loader2, CheckCircle2, Phone } from 'lucide-react';

export default function AdminComplaintsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Modal state
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [newStatus, setNewStatus] = useState<'open' | 'under_review' | 'resolved' | 'rejected'>('open');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadComplaints = async () => {
    try {
      const res = await fetchApi('/admin/complaints');
      if (res.success) setComplaints(res.complaints);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
      return;
    }
    if (user?.role === 'admin') {
      loadComplaints();
    }
  }, [user, authLoading, router]);

  const handleOpenEdit = (c: any) => {
    setSelectedComplaint(c);
    setNewStatus(c.status);
    setAdminNotes(c.adminNotes || '');
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setSaving(true);

    try {
      const res = await fetchApi(`/admin/complaints/${selectedComplaint.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: newStatus,
          adminNotes
        })
      });

      if (res.success) {
        setSelectedComplaint(null);
        await loadComplaints();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update complaint.');
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'resolved': return <Badge variant="success">Resolved</Badge>;
      case 'under_review': return <Badge variant="warning">Under Review</Badge>;
      case 'rejected': return <Badge variant="error">Dismissed</Badge>;
      default: return <Badge variant="warning">Open Grievance</Badge>;
    }
  };

  if (authLoading || loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <button
          onClick={() => router.push('/admin/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs text-apple-gray-500 hover:text-apple-gray-900 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
          Customer Grievances & Complaints
        </h1>
        <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
          Review customer complaints, investigate delays or quality issues, and record official resolutions.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-apple-gray-200 shadow-apple-sm overflow-hidden">
        {complaints.length === 0 ? (
          <div className="p-12 text-center text-xs text-apple-gray-400">
            No complaints currently recorded in the platform database.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-apple-gray-600">
              <thead className="bg-apple-gray-50 text-apple-gray-500 uppercase text-[10px] tracking-wider border-b border-apple-gray-100">
                <tr>
                  <th className="px-6 py-3.5">ID</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">Technician</th>
                  <th className="px-6 py-3.5">Subject & Grievance</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Resolution Notes</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-apple-gray-100">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-apple-gray-50/50">
                    <td className="px-6 py-4 font-bold text-apple-gray-900">#{c.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-apple-gray-900">{c.customerName}</div>
                      <div className="text-[11px] text-apple-gray-400">{c.customerPhone}</div>
                    </td>
                    <td className="px-6 py-4">
                      {c.workerName ? (
                        <>
                          <div className="font-medium text-apple-gray-900">{c.workerName}</div>
                          <div className="text-[11px] text-apple-gray-400">{c.workerPhone}</div>
                        </>
                      ) : (
                        <span className="text-apple-gray-400 italic">General platform</span>
                      )}
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <div className="font-semibold text-apple-gray-900">{c.subject}</div>
                      <div className="text-apple-gray-600 line-clamp-2 mt-0.5">{c.description}</div>
                      <span className="text-[10px] text-apple-gray-400 block mt-1">{formatDate(c.createdAt)}</span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(c.status)}
                    </td>
                    <td className="px-6 py-4 max-w-xs text-[11px] text-apple-gray-500">
                      {c.adminNotes || <span className="italic text-apple-gray-300">Pending review</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleOpenEdit(c)}
                        className="text-xs"
                      >
                        Update
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {selectedComplaint && (
        <Modal
          isOpen={Boolean(selectedComplaint)}
          onClose={() => setSelectedComplaint(null)}
          title={`Update Complaint #${selectedComplaint.id}`}
          description={`Submitted by ${selectedComplaint.customerName}`}
        >
          <form onSubmit={handleSaveStatus} className="space-y-4">
            <div className="p-3 rounded-2xl bg-apple-gray-50 border border-apple-gray-100 text-xs space-y-1">
              <span className="font-semibold text-apple-gray-900 block">{selectedComplaint.subject}</span>
              <p className="text-apple-gray-600 leading-relaxed">{selectedComplaint.description}</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                Investigation Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as any)}
                className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              >
                <option value="open">Open (Awaiting Investigation)</option>
                <option value="under_review">Under Review</option>
                <option value="resolved">Resolved (Action Taken)</option>
                <option value="rejected">Rejected / Dismissed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                Administrative Notes & Resolution Details
              </label>
              <textarea
                rows={3}
                placeholder="Enter counseling action taken, refund note, or resolution summary..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedComplaint(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" loading={saving}>
                Save Resolution
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
