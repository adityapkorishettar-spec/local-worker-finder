'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function AdminBookingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const [bookings, setBookings] = useState<any[]>([]);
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
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
      return;
    }
    if (user?.role === 'admin') {
      loadBookings();
    }
  }, [user, authLoading, router, loadBookings]);

  const handleStatusChange = async (bookingId: number, status: string) => {
    setUpdatingId(bookingId);
    try {
      const res = await fetchApi(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      if (res.success) {
        toast.success(`Booking #${bookingId} updated to ${status.replace('_', ' ')}.`);
        await loadBookings();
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
          All Platform Bookings
        </h1>
        <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
          Monitor and manage service appointment statuses across customers and technicians.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-apple-gray-200 shadow-apple-sm overflow-hidden">
        {bookings.length === 0 ? (
          <div className="p-12 text-center text-xs text-apple-gray-400">
            No bookings recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-apple-gray-600">
              <thead className="bg-apple-gray-50 text-apple-gray-500 uppercase text-[10px] tracking-wider border-b border-apple-gray-100">
                <tr>
                  <th className="px-6 py-3.5">ID</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">Technician</th>
                  <th className="px-6 py-3.5">Schedule</th>
                  <th className="px-6 py-3.5">Problem Details</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Payment</th>
                  <th className="px-6 py-3.5 text-right">Booking Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-apple-gray-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-apple-gray-50/50">
                    <td className="px-6 py-4 font-bold text-apple-gray-900">#{b.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-apple-gray-900">{b.customerName}</div>
                      <div className="text-[11px] text-apple-gray-400">{b.customerPhone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-apple-gray-900">{b.workerName}</div>
                      <div className="text-[11px] text-apple-gray-400">{b.categoryName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div>{formatDate(b.requestedDate)}</div>
                      <div className="text-[11px] text-apple-gray-400">{b.requestedTime}</div>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <p className="line-clamp-2">{b.serviceDescription}</p>
                    </td>
                    <td className="px-6 py-4 font-bold text-apple-gray-900">
                      {formatCurrency(b.serviceAmount)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={b.paymentStatus === 'paid' ? 'success' : 'neutral'}>
                        {b.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <select
                        value={b.status}
                        disabled={updatingId === b.id}
                        onChange={(e) => handleStatusChange(b.id, e.target.value)}
                        className="h-8 rounded-lg border border-apple-gray-200 bg-white px-2 text-xs text-apple-gray-800 focus:border-blue-500 focus:outline-none"
                      >
                        <option value="pending" disabled>Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="rejected">Rejected</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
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
