'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { ArrowLeft, Loader2, CreditCard, Banknote } from 'lucide-react';

export default function AdminPaymentsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadPayments = useCallback(async () => {
    try {
      const res = await fetchApi('/admin/payments');
      if (res.success) setPayments(res.payments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
      return;
    }
    if (user?.role === 'admin') {
      loadPayments();
    }
  }, [user, authLoading, router, loadPayments]);

  const handleStatusChange = async (paymentId: number, paymentStatus: string) => {
    setUpdatingId(paymentId);
    try {
      const res = await fetchApi(`/admin/payments/${paymentId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ paymentStatus })
      });
      if (res.success) {
        toast.success(`Payment #${paymentId} marked as ${paymentStatus}.`);
        await loadPayments();
      }
    } catch (err: any) {
      toast.error(err.message || 'Status update failed.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
      </div>
    );
  }

  const totalSettled = payments
    .filter(p => p.paymentStatus === 'paid')
    .reduce((acc, p) => acc + Number(p.amount), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="inline-flex items-center gap-1.5 text-xs text-apple-gray-500 hover:text-apple-gray-900 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
            Platform Payment Records
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
            Complete transaction ledger across simulated digital payments and offline cash settlements.
          </p>
        </div>

        <div className="bg-white px-5 py-3 rounded-2xl border border-apple-gray-200 shadow-apple-sm text-right">
          <span className="text-[10px] text-apple-gray-400 uppercase font-medium block">Total Paid Volume</span>
          <span className="text-xl font-bold text-apple-gray-900">{formatCurrency(totalSettled)}</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-apple-gray-200 shadow-apple-sm overflow-hidden">
        {payments.length === 0 ? (
          <div className="p-12 text-center text-xs text-apple-gray-400">
            No payments recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-apple-gray-600">
              <thead className="bg-apple-gray-50 text-apple-gray-500 uppercase text-[10px] tracking-wider border-b border-apple-gray-100">
                <tr>
                  <th className="px-6 py-3.5">ID</th>
                  <th className="px-6 py-3.5">Booking</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">Technician</th>
                  <th className="px-6 py-3.5">Method</th>
                  <th className="px-6 py-3.5">Transaction Ref</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-apple-gray-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-apple-gray-50/50">
                    <td className="px-6 py-4 font-bold text-apple-gray-900">#{p.id}</td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-apple-gray-900">#{p.bookingId}</span>
                      <span className="text-apple-gray-400 block text-[11px]">{p.categoryName}</span>
                    </td>
                    <td className="px-6 py-4 font-medium text-apple-gray-900">{p.customerName}</td>
                    <td className="px-6 py-4 text-apple-gray-700">{p.workerName}</td>
                    <td className="px-6 py-4">
                      {p.paymentMethod === 'simulated_online' ? (
                        <span className="inline-flex items-center gap-1 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md font-medium border border-blue-200 text-[11px]">
                          <CreditCard className="w-3 h-3" /> Digital Demo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-medium border border-emerald-200 text-[11px]">
                          <Banknote className="w-3 h-3" /> Cash on Site
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-[11px] text-apple-gray-500">
                      {p.transactionReference}
                    </td>
                    <td className="px-6 py-4 font-bold text-apple-gray-900">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="px-6 py-4 text-apple-gray-400">
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Badge
                          variant={
                            p.paymentStatus === 'paid' ? 'success' :
                            p.paymentStatus === 'pending' ? 'warning' : 'error'
                          }
                        >
                          {p.paymentStatus}
                        </Badge>
                        <select
                          value={p.paymentStatus}
                          disabled={updatingId === p.id}
                          onChange={(e) => handleStatusChange(p.id, e.target.value)}
                          className="h-8 rounded-lg border border-apple-gray-200 bg-white px-2 text-xs text-apple-gray-800 focus:border-blue-500 focus:outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
