'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { Booking } from '@/types';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { Star, ArrowLeft, Loader2, MessageSquare, CheckCircle2 } from 'lucide-react';

export default function CustomerReviewsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();

  const [reviews, setReviews] = useState<any[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [revRes, bookRes] = await Promise.all([
        fetchApi('/bookings/reviews/my'),
        fetchApi('/bookings')
      ]);
      if (revRes.success) setReviews(revRes.reviews);
      if (bookRes.success) setBookings(bookRes.bookings);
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
    if (user && user.role !== 'customer') {
      router.push('/login');
      return;
    }
    if (user) {
      loadData();
    }
  }, [user, authLoading, router, loadData]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;
    if (reviewText.trim().length < 5) {
      toast.error('Please write at least 5 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetchApi(`/bookings/${reviewBooking.id}/review`, {
        method: 'POST',
        body: JSON.stringify({ rating, reviewText })
      });
      if (res.success) {
        toast.success('Review published! Thank you for your feedback.');
        setReviewBooking(null);
        setReviewText('');
        setRating(5);
        await loadData();
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  const pendingReviews = bookings.filter(b => b.status === 'completed' && !b.reviewId);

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
        <button
          onClick={() => router.push('/customer/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs text-apple-gray-500 hover:text-apple-gray-900 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
          My Reviews & Ratings
        </h1>
        <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
          Rate completed services and inspect your published feedback for local professionals.
        </p>
      </div>

      {/* Pending Review Prompts */}
      {pendingReviews.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-amber-950">
            Completed Jobs Awaiting Your Review ({pendingReviews.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingReviews.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-amber-200 p-4 flex items-center justify-between gap-3 shadow-apple-sm"
              >
                <div className="space-y-0.5 text-xs">
                  <div className="font-semibold text-apple-gray-900">{b.workerName}</div>
                  <div className="text-apple-gray-500">
                    Booking #{b.id} • {b.categoryName} • {formatDate(b.requestedDate)}
                  </div>
                </div>
                <Button
                  size="sm"
                  className="text-xs shrink-0 gap-1"
                  onClick={() => {
                    setReviewBooking(b);
                    setRating(5);
                    setReviewText('');
                  }}
                >
                  <Star className="w-3.5 h-3.5 fill-amber-300" />
                  Rate Service
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submitted Reviews */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-apple-gray-900">
          Submitted Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <div className="bg-white rounded-3xl border border-apple-gray-200 p-12 text-center space-y-3">
            <MessageSquare className="w-8 h-8 text-apple-gray-300 mx-auto" />
            <p className="text-xs text-apple-gray-500">
              You haven’t submitted any service reviews yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-apple-gray-200 p-5 shadow-apple-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/workers/${r.workerProfileId}`}
                      className="font-semibold text-sm text-apple-gray-900 hover:text-blue-600 transition-colors"
                    >
                      {r.workerName}
                    </Link>
                    <p className="text-[11px] text-apple-gray-500">
                      {r.categoryName} • Booking #{r.bookingId} • {r.workerLocality}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg text-xs font-bold text-amber-800">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span>{r.rating}.0</span>
                  </div>
                </div>

                <p className="text-xs text-apple-gray-700 leading-relaxed bg-apple-gray-50 p-3 rounded-xl border border-apple-gray-100">
                  “{r.reviewText}”
                </p>

                <div className="flex items-center justify-between text-[11px] text-apple-gray-400">
                  <span className="flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified Booking
                  </span>
                  <span>{formatDate(r.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      <Modal
        isOpen={Boolean(reviewBooking)}
        onClose={() => setReviewBooking(null)}
        title={`Rate ${reviewBooking?.workerName}`}
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-apple-gray-700">Rating</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`p-2 rounded-xl border transition-all ${
                    rating >= star
                      ? 'bg-amber-50 border-amber-300 text-amber-500'
                      : 'bg-white border-apple-gray-200 text-apple-gray-300'
                  }`}
                >
                  <Star className={`w-5 h-5 ${rating >= star ? 'fill-amber-400' : ''}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-apple-gray-700 mb-1">
              Your Review
            </label>
            <textarea
              rows={3}
              placeholder="Share details on punctuality, quality of work, and pricing..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-apple-gray-100">
            <Button type="button" variant="secondary" size="sm" onClick={() => setReviewBooking(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={submitting}>
              Publish Review
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
