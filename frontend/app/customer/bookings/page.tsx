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
  CreditCard,
  Star,
  XCircle,
  CheckCircle2,
  Loader2,
  FileText,
  AlertCircle
} from 'lucide-react';

export default function CustomerBookingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Review modal state
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  // Cancellation modal state
  const [cancelBooking, setCancelBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelSubmitting, setCancelSubmitting] = useState(false);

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
    if (user) {
      loadBookings();
    }
  }, [user, authLoading, router, loadBookings]);

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelBooking) return;
    setCancelSubmitting(true);
    try {
      const res = await fetchApi(`/bookings/${cancelBooking.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'cancelled',
          cancellationReason: cancelReason || 'Cancelled by customer'
        })
      });
      if (res.success) {
        toast.success(`Booking #${cancelBooking.id} cancelled.`);
        setCancelBooking(null);
        setCancelReason('');
        await loadBookings();
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to cancel booking.');
    } finally {
      setCancelSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;
    if (!reviewText || reviewText.length < 5) {
      setReviewError('Please write at least 5 characters for your review.');
      return;
    }

    setReviewSubmitting(true);
    setReviewError('');

    try {
      const res = await fetchApi(`/bookings/${reviewBooking.id}/review`, {
        method: 'POST',
        body: JSON.stringify({ rating, reviewText })
      });
      if (res.success) {
        setReviewBooking(null);
        setReviewText('');
        setRating(5);
        await loadBookings();
      }
    } catch (err: any) {
      setReviewError(err.message || 'Failed to submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'accepted': return <Badge variant="info">Accepted</Badge>;
      case 'in_progress': return <Badge variant="warning">In Progress</Badge>;
      case 'completed': return <Badge variant="success">Completed</Badge>;
      case 'cancelled': return <Badge variant="neutral">Cancelled</Badge>;
      case 'rejected': return <Badge variant="error">Declined</Badge>;
      default: return <Badge variant="warning">Pending Confirmation</Badge>;
    }
  };

  const filteredBookings = bookings.filter(b => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'active') return ['pending', 'accepted', 'in_progress'].includes(b.status);
    if (filterStatus === 'completed') return b.status === 'completed';
    if (filterStatus === 'cancelled') return ['cancelled', 'rejected'].includes(b.status);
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
            My Service Bookings
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
            Track status, contact assigned professionals, settle payments, and rate completed work.
          </p>
        </div>

        <Link href="/workers">
          <Button size="sm">Book New Service</Button>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-apple-gray-200 pb-3 text-xs overflow-x-auto">
        {[
          { id: 'all', label: `All (${bookings.length})` },
          { id: 'active', label: `Active / Pending (${bookings.filter(b => ['pending', 'accepted', 'in_progress'].includes(b.status)).length})` },
          { id: 'completed', label: `Completed (${bookings.filter(b => b.status === 'completed').length})` },
          { id: 'cancelled', label: `Cancelled / Declined (${bookings.filter(b => ['cancelled', 'rejected'].includes(b.status)).length})` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition-colors whitespace-nowrap ${
              filterStatus === tab.id
                ? 'bg-apple-gray-900 text-white shadow-apple-sm'
                : 'text-apple-gray-600 hover:bg-apple-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-apple-gray-200 p-12 text-center max-w-md mx-auto space-y-3">
          <Calendar className="w-8 h-8 text-apple-gray-300 mx-auto" />
          <h3 className="font-semibold text-sm text-apple-gray-900">No bookings in this tab</h3>
          <p className="text-xs text-apple-gray-500">
            When you schedule service appointments with professionals, they will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => (
            <div
              key={b.id}
              id={`booking-${b.id}`}
              className="bg-white rounded-2xl border border-apple-gray-200 p-5 sm:p-6 shadow-apple-sm space-y-4"
            >
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-apple-gray-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200">
                    #{b.id}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-apple-gray-900">
                      {b.workerName}
                    </h3>
                    <p className="text-xs text-apple-gray-500">
                      {b.categoryName} • {b.workerLocality}, {b.workerCity}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  {getStatusBadge(b.status)}
                  <Badge variant={b.paymentStatus === 'paid' ? 'success' : 'neutral'} className="capitalize">
                    Payment: {b.paymentStatus}
                  </Badge>
                </div>
              </div>

              {/* Booking details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-apple-gray-50 rounded-xl border border-apple-gray-100 space-y-1">
                  <span className="text-apple-gray-400 block uppercase text-[10px] font-medium">Service Time</span>
                  <span className="font-semibold text-apple-gray-900 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-apple-gray-500" />
                    {formatDate(b.requestedDate)}
                  </span>
                  <span className="text-apple-gray-500 block">{b.requestedTime}</span>
                </div>

                <div className="p-3 bg-apple-gray-50 rounded-xl border border-apple-gray-100 space-y-1">
                  <span className="text-apple-gray-400 block uppercase text-[10px] font-medium">Service Amount</span>
                  <span className="font-bold text-apple-gray-900 text-sm">
                    {formatCurrency(b.serviceAmount)}
                  </span>
                  {b.paymentMethod && (
                    <span className="text-apple-gray-500 block text-[10px]">
                      Method: {b.paymentMethod === 'simulated_online' ? 'Simulated Digital' : 'Cash on Service'}
                    </span>
                  )}
                </div>

                <div className="p-3 bg-apple-gray-50 rounded-xl border border-apple-gray-100 space-y-1">
                  <span className="text-apple-gray-400 block uppercase text-[10px] font-medium">Technician Contact</span>
                  {b.workerPhone ? (
                    <a
                      href={`tel:${b.workerPhone}`}
                      className="font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 mt-0.5"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {b.workerPhone}
                    </a>
                  ) : (
                    <span className="text-apple-gray-500">Contact available after accept</span>
                  )}
                </div>
              </div>

              {/* Problem description */}
              <div className="text-xs bg-apple-gray-50/50 p-3 rounded-xl border border-apple-gray-100 space-y-1">
                <span className="text-apple-gray-400 font-medium">Problem Description:</span>
                <p className="text-apple-gray-700 leading-relaxed">{b.serviceDescription}</p>
                {b.customerAddress && (
                  <p className="text-apple-gray-500 text-[11px] pt-1 border-t border-apple-gray-200/60 mt-1">
                    📍 Address: {b.customerAddress}
                  </p>
                )}
                {b.cancellationReason && (
                  <p className="text-rose-600 text-[11px] pt-1">
                    ⚠️ Note: {b.cancellationReason}
                  </p>
                )}
              </div>

              {/* Action Buttons Row */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-apple-gray-400">
                  Requested on {formatDate(b.createdAt)}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Link href={`/customer/bookings/${b.id}`}>
                    <Button variant="secondary" size="sm" className="text-xs">
                      View Details
                    </Button>
                  </Link>
                  {/* Cancel button if pending or accepted */}
                  {['pending', 'accepted'].includes(b.status) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-rose-600 hover:bg-rose-50"
                      onClick={() => setCancelBooking(b)}
                    >
                      Cancel Booking
                    </Button>
                  )}

                  {/* Payment button if accepted or completed & not paid */}
                  {['accepted', 'in_progress', 'completed'].includes(b.status) && b.paymentStatus !== 'paid' && (
                    <Link href={`/customer/payment/${b.id}`}>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-xs gap-1">
                        <CreditCard className="w-3.5 h-3.5" />
                        Settle Payment ({formatCurrency(b.serviceAmount)})
                      </Button>
                    </Link>
                  )}

                  {/* Review button if completed */}
                  {b.status === 'completed' && (
                    b.reviewId ? (
                      <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                        <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-600" />
                        Reviewed ({b.reviewRating}★)
                      </span>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="text-xs gap-1 border-apple-gray-300"
                        onClick={() => setReviewBooking(b)}
                      >
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        Write Review
                      </Button>
                    )
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {reviewBooking && (
        <Modal
          isOpen={Boolean(reviewBooking)}
          onClose={() => setReviewBooking(null)}
          title="Rate & Review Professional"
          description={`Share your experience with ${reviewBooking.workerName} for Booking #${reviewBooking.id}`}
        >
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            {reviewError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {reviewError}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-2">
                Overall Rating
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= rating ? 'fill-amber-400 text-amber-500' : 'text-apple-gray-200'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-sm font-semibold text-apple-gray-700 ml-2">{rating} of 5 Stars</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                Your Feedback & Comments
              </label>
              <textarea
                rows={3}
                placeholder="How was the punctuality, cleanliness, quality of repair, and pricing?"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                required
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setReviewBooking(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" loading={reviewSubmitting}>
                Publish Review
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancelBooking && (
        <Modal
          isOpen={Boolean(cancelBooking)}
          onClose={() => setCancelBooking(null)}
          title="Cancel Booking Request"
          description={`Are you sure you want to cancel booking #${cancelBooking.id}?`}
        >
          <form onSubmit={handleCancelSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                Reason for Cancellation (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Problem resolved, change of plan, booked another time..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setCancelBooking(null)}>
                Keep Booking
              </Button>
              <Button type="submit" variant="danger" size="sm" loading={cancelSubmitting}>
                Confirm Cancellation
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
