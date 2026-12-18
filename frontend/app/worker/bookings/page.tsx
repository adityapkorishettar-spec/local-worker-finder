'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { Booking } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  CheckCircle2,
  XCircle,
  Play,
  Check,
  Loader2,
  AlertCircle,
  Banknote
} from 'lucide-react';

export default function WorkerBookingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'active' | 'completed'>('all');

  // Rejection modal
  const [rejectModalBooking, setRejectModalBooking] = useState<Booking | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadBookings = useCallback(async () => {
    try {
      const res = await fetchApi('/bookings');
      if (res.success) {
        setBookings(res.bookings);
      }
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

  const handleUpdateStatus = async (bookingId: number, status: string, reason?: string) => {
    setActionLoading(true);
    try {
      const res = await fetchApi(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          cancellationReason: reason || undefined
        })
      });
      if (res.success) {
        toast.success(`Booking #${bookingId} marked as ${status.replace('_', ' ')}.`);
        setRejectModalBooking(null);
        setRejectReason('');
        await loadBookings();
      }
    } catch (err: any) {
      toast.error(err.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkCashPaid = async (bookingId: number) => {
    setActionLoading(true);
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
      toast.error(err.message || 'Failed to update payment status.');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'accepted': return <Badge variant="info">Accepted</Badge>;
      case 'in_progress': return <Badge variant="warning">In Progress</Badge>;
      case 'completed': return <Badge variant="success">Completed</Badge>;
      case 'cancelled': return <Badge variant="neutral">Cancelled by Customer</Badge>;
      case 'rejected': return <Badge variant="error">Declined by You</Badge>;
      default: return <Badge variant="warning">Incoming Request</Badge>;
    }
  };

  const filteredBookings = bookings.filter(b => {
    if (filter === 'pending') return b.status === 'pending';
    if (filter === 'active') return ['accepted', 'in_progress'].includes(b.status);
    if (filter === 'completed') return b.status === 'completed';
    return true;
  });

  if (authLoading || loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
          Booking Management
        </h1>
        <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
          Review incoming requests, confirm appointments, communicate with clients, and mark jobs completed.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-apple-gray-200 pb-3 text-xs overflow-x-auto">
        {[
          { id: 'all', label: `All Bookings (${bookings.length})` },
          { id: 'pending', label: `Pending Requests (${bookings.filter(b => b.status === 'pending').length})` },
          { id: 'active', label: `Confirmed / In Progress (${bookings.filter(b => ['accepted', 'in_progress'].includes(b.status)).length})` },
          { id: 'completed', label: `Completed (${bookings.filter(b => b.status === 'completed').length})` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-colors whitespace-nowrap ${
              filter === tab.id
                ? 'bg-apple-gray-900 text-white shadow-apple-sm'
                : 'text-apple-gray-600 hover:bg-apple-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings cards */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-apple-gray-200 p-12 text-center max-w-md mx-auto space-y-3">
          <Calendar className="w-8 h-8 text-apple-gray-300 mx-auto" />
          <h3 className="font-semibold text-sm text-apple-gray-900">No bookings in this tab</h3>
          <p className="text-xs text-apple-gray-500">
            Booking requests matching this filter will show up here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => (
            <div
              key={b.id}
              className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-apple-sm space-y-4 transition-all ${
                b.status === 'pending' ? 'border-amber-300 ring-2 ring-amber-300/20' : 'border-apple-gray-200'
              }`}
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-apple-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-apple-gray-100 text-apple-gray-800 font-bold text-xs flex items-center justify-center border border-apple-gray-200">
                    #{b.id}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-apple-gray-900">
                      Customer: {b.customerName}
                    </h3>
                    <p className="text-xs text-apple-gray-500">
                      Locality: {b.customerLocality}, {b.customerCity}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {getStatusBadge(b.status)}
                  <Badge variant={b.paymentStatus === 'paid' ? 'success' : 'neutral'} className="capitalize">
                    Payment: {b.paymentStatus}
                  </Badge>
                </div>
              </div>

              {/* Grid info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-apple-gray-50 rounded-xl border border-apple-gray-100 space-y-1">
                  <span className="text-apple-gray-400 block uppercase text-[10px] font-medium">Requested Schedule</span>
                  <span className="font-semibold text-apple-gray-900 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-apple-gray-500" />
                    {formatDate(b.requestedDate)}
                  </span>
                  <span className="text-apple-gray-500 block">{b.requestedTime}</span>
                </div>

                <div className="p-3 bg-apple-gray-50 rounded-xl border border-apple-gray-100 space-y-1">
                  <span className="text-apple-gray-400 block uppercase text-[10px] font-medium">Customer Phone</span>
                  <a
                    href={`tel:${b.customerPhone}`}
                    className="font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 mt-0.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {b.customerPhone}
                  </a>
                  <span className="text-apple-gray-400 block text-[10px]">Tap to call customer</span>
                </div>

                <div className="p-3 bg-apple-gray-50 rounded-xl border border-apple-gray-100 space-y-1">
                  <span className="text-apple-gray-400 block uppercase text-[10px] font-medium">Agreed Service Price</span>
                  <span className="font-bold text-apple-gray-900 text-sm">
                    {formatCurrency(b.serviceAmount)}
                  </span>
                  <span className="text-apple-gray-400 block text-[10px]">Settled via online/offline</span>
                </div>
              </div>

              {/* Customer work description & address */}
              <div className="text-xs bg-apple-gray-50/60 p-3 rounded-xl border border-apple-gray-100 space-y-1.5">
                <div className="flex items-start gap-1">
                  <span className="text-apple-gray-400 font-medium shrink-0">Problem:</span>
                  <span className="text-apple-gray-800">{b.serviceDescription}</span>
                </div>
                {b.customerAddress && (
                  <div className="flex items-start gap-1 text-apple-gray-600 border-t border-apple-gray-200/60 pt-1 text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-apple-gray-400 shrink-0 mt-0.5" />
                    <span>Customer Address: {b.customerAddress}</span>
                  </div>
                )}
                {b.cancellationReason && (
                  <p className="text-rose-600 text-[11px] pt-1">
                    ⚠️ Note: {b.cancellationReason}
                  </p>
                )}
              </div>

              {/* Interactive State Actions */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-apple-gray-400">
                  Received on {formatDate(b.createdAt)}
                </span>

                <div className="flex items-center gap-2 flex-wrap">
                  <Link href={`/worker/bookings/${b.id}`}>
                    <Button variant="secondary" size="sm" className="text-xs">
                      Details
                    </Button>
                  </Link>
                  {b.paymentStatus !== 'paid' && ['accepted', 'in_progress', 'completed'].includes(b.status) && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs gap-1 text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                      onClick={() => handleMarkCashPaid(b.id)}
                      disabled={actionLoading}
                    >
                      <Banknote className="w-3.5 h-3.5" />
                      Mark Cash Paid
                    </Button>
                  )}
                  {/* If Pending: Accept or Reject */}
                  {b.status === 'pending' && (
                    <>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="text-xs text-rose-600 hover:bg-rose-50"
                        onClick={() => setRejectModalBooking(b)}
                        disabled={actionLoading}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Decline
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        className="text-xs bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => handleUpdateStatus(b.id, 'accepted')}
                        loading={actionLoading}
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept Booking
                      </Button>
                    </>
                  )}

                  {/* If Accepted: Start Job or Mark Completed */}
                  {b.status === 'accepted' && (
                    <>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="text-xs gap-1"
                        onClick={() => handleUpdateStatus(b.id, 'in_progress')}
                        disabled={actionLoading}
                      >
                        <Play className="w-3.5 h-3.5 text-amber-500" />
                        Start Service
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        className="text-xs bg-emerald-600 hover:bg-emerald-700 gap-1"
                        onClick={() => handleUpdateStatus(b.id, 'completed')}
                        disabled={actionLoading}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Job Completed
                      </Button>
                    </>
                  )}

                  {/* If In Progress: Mark Completed */}
                  {b.status === 'in_progress' && (
                    <Button
                      variant="primary"
                      size="sm"
                      className="text-xs bg-emerald-600 hover:bg-emerald-700 gap-1"
                      onClick={() => handleUpdateStatus(b.id, 'completed')}
                      disabled={actionLoading}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Job Completed
                    </Button>
                  )}

                  {/* If Completed */}
                  {b.status === 'completed' && (
                    <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Job Completed
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalBooking && (
        <Modal
          isOpen={Boolean(rejectModalBooking)}
          onClose={() => setRejectModalBooking(null)}
          title="Decline Booking Request"
          description={`Decline booking #${rejectModalBooking.id} from ${rejectModalBooking.customerName}`}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                Reason for declining (shared with customer)
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Schedule already fully occupied at requested time / Out of service area today..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setRejectModalBooking(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                loading={actionLoading}
                onClick={() => handleUpdateStatus(rejectModalBooking.id, 'rejected', rejectReason)}
              >
                Confirm Decline
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
