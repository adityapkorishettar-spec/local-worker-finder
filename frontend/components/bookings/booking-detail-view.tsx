'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Phone,
  CreditCard,
  Banknote,
  Star,
  CheckCircle2,
  Loader2,
  Play,
  FileText
} from 'lucide-react';

interface BookingDetailViewProps {
  expectedRole: 'customer' | 'worker';
  backHref: string;
}

export function BookingDetailView({ expectedRole, backHref }: BookingDetailViewProps) {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const loadBooking = useCallback(async () => {
    try {
      const res = await fetchApi(`/bookings/${bookingId}`);
      if (res.success) setBooking(res.booking);
    } catch (err: any) {
      toast.error(err.message || 'Could not load booking details.');
    } finally {
      setLoading(false);
    }
  }, [bookingId, toast]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user && user.role !== expectedRole) {
      router.push('/login');
      return;
    }
    if (user && bookingId) {
      loadBooking();
    }
  }, [user, authLoading, expectedRole, bookingId, router, loadBooking]);

  const handleStatusChange = async (status: string) => {
    setActionLoading(true);
    try {
      const res = await fetchApi(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      if (res.success) {
        toast.success(`Booking marked as ${status.replace('_', ' ')}.`);
        await loadBooking();
      }
    } catch (err: any) {
      toast.error(err.message || 'Status update failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkCashPaid = async () => {
    setActionLoading(true);
    try {
      const res = await fetchApi(`/bookings/${bookingId}/payment-status`, {
        method: 'PATCH',
        body: JSON.stringify({ paymentStatus: 'paid' })
      });
      if (res.success) {
        toast.success('Cash payment confirmed and marked as Paid.');
        await loadBooking();
      }
    } catch (err: any) {
      toast.error(err.message || 'Could not update payment status.');
    } finally {
      setActionLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center space-y-4">
        <h2 className="text-lg font-semibold text-apple-gray-900">Booking Not Found</h2>
        <Button variant="outline" size="sm" onClick={() => router.push(backHref)}>
          Return to Bookings
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <button
        onClick={() => router.push(backHref)}
        className="inline-flex items-center gap-1.5 text-xs text-apple-gray-500 hover:text-apple-gray-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to All Bookings
      </button>

      <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 sm:p-8 shadow-apple-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-apple-gray-100 pb-5">
          <div>
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
              {booking.categoryName} Service
            </span>
            <h1 className="text-2xl font-bold text-apple-gray-900 mt-0.5">
              Booking #{booking.id}
            </h1>
            <p className="text-xs text-apple-gray-400 mt-0.5">
              Created on {formatDate(booking.createdAt)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant={
                booking.status === 'completed' ? 'success' :
                booking.status === 'accepted' ? 'info' :
                booking.status === 'in_progress' || booking.status === 'pending' ? 'warning' :
                booking.status === 'rejected' ? 'error' : 'neutral'
              }
            >
              Status: {booking.status.replace('_', ' ')}
            </Badge>
            <Badge variant={booking.paymentStatus === 'paid' ? 'success' : 'neutral'}>
              Payment: {booking.paymentStatus}
            </Badge>
          </div>
        </div>

        {/* Parties & Schedule Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-apple-gray-50 border border-apple-gray-100 space-y-1.5">
            <span className="text-[10px] font-semibold uppercase text-apple-gray-400 block">
              Requested Schedule
            </span>
            <div className="font-semibold text-apple-gray-900 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-blue-600" />
              {formatDate(booking.requestedDate)}
            </div>
            <div className="text-apple-gray-600">{booking.requestedTime}</div>
          </div>

          <div className="p-4 rounded-2xl bg-apple-gray-50 border border-apple-gray-100 space-y-1.5">
            <span className="text-[10px] font-semibold uppercase text-apple-gray-400 block">
              {expectedRole === 'customer' ? 'Assigned Professional' : 'Customer Contact'}
            </span>
            <div className="font-semibold text-apple-gray-900">
              {expectedRole === 'customer' ? booking.workerName : booking.customerName}
            </div>
            <a
              href={`tel:${expectedRole === 'customer' ? booking.workerPhone : booking.customerPhone}`}
              className="inline-flex items-center gap-1 text-blue-600 font-medium hover:underline"
            >
              <Phone className="w-3.5 h-3.5" />
              {expectedRole === 'customer' ? booking.workerPhone : booking.customerPhone}
            </a>
            <div className="text-apple-gray-500">
              {expectedRole === 'customer'
                ? `${booking.workerLocality}, ${booking.workerCity}`
                : `${booking.customerLocality}, ${booking.customerCity}`}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-apple-gray-50 border border-apple-gray-100 space-y-1.5">
            <span className="text-[10px] font-semibold uppercase text-apple-gray-400 block">
              Service Charge
            </span>
            <div className="text-lg font-bold text-apple-gray-900">
              {formatCurrency(booking.serviceAmount)}
            </div>
            {booking.paymentMethod ? (
              <div className="flex items-center gap-1 text-apple-gray-600">
                {booking.paymentMethod === 'simulated_online' ? (
                  <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                ) : (
                  <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                )}
                <span>
                  {booking.paymentMethod === 'simulated_online' ? 'Simulated Digital' : 'Offline Cash'}
                </span>
              </div>
            ) : (
              <span className="text-apple-gray-400">Payment not initiated</span>
            )}
          </div>
        </div>

        {/* Work Description & Address */}
        <div className="p-4 rounded-2xl bg-apple-gray-50/70 border border-apple-gray-100 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-apple-gray-900">
            <FileText className="w-4 h-4 text-apple-gray-400" />
            <span>Service Description</span>
          </div>
          <p className="text-apple-gray-700 leading-relaxed">{booking.serviceDescription}</p>
          {booking.customerAddress && (
            <div className="pt-2 border-t border-apple-gray-200/70 flex items-start gap-1.5 text-apple-gray-600">
              <MapPin className="w-4 h-4 text-apple-gray-400 shrink-0 mt-0.5" />
              <span>Service Address: {booking.customerAddress}</span>
            </div>
          )}
          {booking.cancellationReason && (
            <p className="text-rose-600 pt-1">Note: {booking.cancellationReason}</p>
          )}
        </div>

        {/* Payment Receipt Info if exists */}
        {booking.paymentId && (
          <div className="p-4 rounded-2xl border border-apple-gray-200 bg-white space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-apple-gray-900">Payment Record</span>
              <Badge variant={booking.paymentRecordStatus === 'paid' ? 'success' : 'warning'}>
                {booking.paymentRecordStatus}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-apple-gray-600">
              <span>Ref: <strong className="font-mono text-apple-gray-900">{booking.transactionReference}</strong></span>
              <span>Amount: <strong>{formatCurrency(booking.paymentAmount)}</strong></span>
              {booking.paymentDate && <span>Recorded: {formatDate(booking.paymentDate)}</span>}
            </div>
          </div>
        )}

        {/* Review Info if exists */}
        {booking.reviewId && (
          <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 space-y-1.5 text-xs">
            <div className="flex items-center gap-2 font-semibold text-amber-900">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              <span>Customer Review ({booking.reviewRating}/5 Stars)</span>
            </div>
            <p className="text-apple-gray-700">“{booking.reviewText}”</p>
          </div>
        )}

        {/* Contextual Actions */}
        <div className="pt-3 border-t border-apple-gray-100 flex flex-wrap items-center justify-end gap-2">
          {expectedRole === 'customer' && ['accepted', 'in_progress', 'completed'].includes(booking.status) && booking.paymentStatus !== 'paid' && (
            <Link href={`/customer/payment/${booking.id}`}>
              <Button size="sm" className="gap-1.5 text-xs">
                <CreditCard className="w-3.5 h-3.5" />
                {booking.paymentId ? 'Pay Online Instead' : `Settle Payment (${formatCurrency(booking.serviceAmount)})`}
              </Button>
            </Link>
          )}

          {expectedRole === 'customer' && ['pending', 'accepted'].includes(booking.status) && (
            <Button
              variant="danger"
              size="sm"
              className="text-xs"
              loading={actionLoading}
              onClick={() => handleStatusChange('cancelled')}
            >
              Cancel Booking
            </Button>
          )}

          {expectedRole === 'worker' && booking.status === 'pending' && (
            <>
              <Button
                variant="secondary"
                size="sm"
                className="text-xs text-rose-600"
                loading={actionLoading}
                onClick={() => handleStatusChange('rejected')}
              >
                Decline
              </Button>
              <Button
                size="sm"
                className="text-xs bg-emerald-600 hover:bg-emerald-700"
                loading={actionLoading}
                onClick={() => handleStatusChange('accepted')}
              >
                Accept Booking
              </Button>
            </>
          )}

          {expectedRole === 'worker' && booking.status === 'accepted' && (
            <Button
              variant="secondary"
              size="sm"
              className="text-xs gap-1"
              loading={actionLoading}
              onClick={() => handleStatusChange('in_progress')}
            >
              <Play className="w-3.5 h-3.5 text-amber-500" />
              Start Service
            </Button>
          )}

          {expectedRole === 'worker' && ['accepted', 'in_progress'].includes(booking.status) && (
            <Button
              size="sm"
              className="text-xs bg-emerald-600 hover:bg-emerald-700 gap-1"
              loading={actionLoading}
              onClick={() => handleStatusChange('completed')}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Mark Job Completed
            </Button>
          )}

          {expectedRole === 'worker' && booking.paymentStatus !== 'paid' && ['accepted', 'in_progress', 'completed'].includes(booking.status) && (
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1 text-emerald-700 border-emerald-300 hover:bg-emerald-50"
              loading={actionLoading}
              onClick={handleMarkCashPaid}
            >
              <Banknote className="w-3.5 h-3.5" />
              Mark Cash Collected
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
