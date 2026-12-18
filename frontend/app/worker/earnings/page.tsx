'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { Booking } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { CreditCard, Banknote, Loader2 } from 'lucide-react';

export default function WorkerEarningsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadBookings = useCallback(async () => {
    try {
      const res = await fetchApi('/bookings');
      if (res.success) setBookings(res.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user && user.role !== 'worker') {
      router.push('/login');
      return;
    }
    if (user) {
      loadBookings();
    }
  }, [user, authLoading, router, loadBookings]);

  const handleMarkPaid = async (bookingId: number) => {
    setUpdatingId(bookingId);
    try {
      const res = await fetchApi(`/bookings/${bookingId}/payment-status`, {
        method: 'PATCH',
        body: JSON.stringify({ paymentStatus: 'paid' })
      });
      if (res.success) {
        toast.success(`Cash payment confirmed for Booking #${bookingId}.`);
        await loadBookings();
      }
    } catch (err: any) {
      toast.error(err.message || 'Could not update payment status.');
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

  const paidBookings = bookings.filter(b => b.paymentStatus === 'paid');
  const paymentRecords = bookings.filter(b => b.paymentId || b.paymentStatus === 'paid');
  const onlineEarnings = paidBookings
    .filter(b => b.paymentMethod === 'simulated_online')
    .reduce((acc, b) => acc + Number(b.serviceAmount), 0);
  const cashEarnings = paidBookings
    .filter(b => b.paymentMethod === 'offline_cash')
    .reduce((acc, b) => acc + Number(b.serviceAmount), 0);
  const totalEarnings = onlineEarnings + cashEarnings;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
          Earnings & Payment Records
        </h1>
        <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
          Review payments received across simulated digital settlements and confirm offline cash collections.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-1">
          <span className="text-xs text-apple-gray-500">Total Settled Revenue</span>
          <div className="text-2xl font-bold text-apple-gray-900">{formatCurrency(totalEarnings)}</div>
          <span className="text-[11px] text-emerald-600 font-medium">{paidBookings.length} paid transactions</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-1">
          <span className="text-xs text-apple-gray-500">Digital / Online</span>
          <div className="text-2xl font-bold text-blue-600">{formatCurrency(onlineEarnings)}</div>
          <span className="text-[11px] text-apple-gray-400">Simulated checkout receipts</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-1">
          <span className="text-xs text-apple-gray-500">Cash Settlements</span>
          <div className="text-2xl font-bold text-emerald-600">{formatCurrency(cashEarnings)}</div>
          <span className="text-[11px] text-apple-gray-400">Direct cash on site</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-apple-gray-200 shadow-apple-sm overflow-hidden">
        <div className="p-6 border-b border-apple-gray-100">
          <h3 className="font-semibold text-sm text-apple-gray-900">Payment Transactions</h3>
        </div>

        {paymentRecords.length === 0 ? (
          <div className="p-12 text-center text-xs text-apple-gray-400">
            No payments have been recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-apple-gray-600">
              <thead className="bg-apple-gray-50 text-apple-gray-500 uppercase text-[10px] tracking-wider border-b border-apple-gray-100">
                <tr>
                  <th className="px-6 py-3">Booking ID</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Method</th>
                  <th className="px-6 py-3">Reference</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-apple-gray-100">
                {paymentRecords.map((b) => (
                  <tr key={b.id} className="hover:bg-apple-gray-50/50">
                    <td className="px-6 py-4 font-semibold text-apple-gray-900">#{b.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-apple-gray-900">{b.customerName}</div>
                      <div className="text-[11px] text-apple-gray-400">{b.customerLocality}</div>
                    </td>
                    <td className="px-6 py-4 capitalize">
                      {b.paymentMethod === 'simulated_online' ? (
                        <span className="inline-flex items-center gap-1 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md font-medium border border-blue-200 text-[11px]">
                          <CreditCard className="w-3 h-3" /> Digital
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-medium border border-emerald-200 text-[11px]">
                          <Banknote className="w-3 h-3" /> Cash
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-[11px] text-apple-gray-500">
                      {b.transactionReference || 'N/A'}
                    </td>
                    <td className="px-6 py-4 font-bold text-apple-gray-900">
                      {formatCurrency(b.serviceAmount)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={b.paymentStatus === 'paid' ? 'success' : 'warning'}>
                        {b.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {b.paymentStatus !== 'paid' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                          loading={updatingId === b.id}
                          onClick={() => handleMarkPaid(b.id)}
                        >
                          Mark Cash Paid
                        </Button>
                      ) : (
                        <span className="text-[11px] text-apple-gray-400">Settled</span>
                      )}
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
