'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Star, Loader2 } from 'lucide-react';

export default function WorkerReviewsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
      // Get worker profile details with reviews by userId
      fetchApi(`/workers/${user.id}?by=user`)
        .then((res) => {
          if (res.success && res.worker?.reviews) {
            setReviews(res.worker.reviews);
          }
        })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
      </div>
    );
  }

  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
            Customer Reviews & Ratings
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
            Ratings left by verified customers who completed bookings with you.
          </p>
        </div>

        <div className="bg-white px-4 py-2 rounded-2xl border border-apple-gray-200 shadow-apple-sm flex items-center gap-2">
          <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          <span className="text-xl font-bold text-apple-gray-900">{avgRating}</span>
          <span className="text-xs text-apple-gray-400">({reviews.length} reviews)</span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="bg-white rounded-3xl border border-apple-gray-200 p-12 text-center text-xs text-apple-gray-400">
          No customer reviews received yet. Complete service bookings to accumulate positive ratings!
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl border border-apple-gray-200 p-5 shadow-apple-sm space-y-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-sm text-apple-gray-900">{r.customerName}</span>
                  {r.customerCity && (
                    <span className="text-xs text-apple-gray-400 ml-1">({r.customerCity})</span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < r.rating ? 'fill-amber-400 text-amber-500' : 'text-apple-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs text-apple-gray-600 leading-relaxed">{r.reviewText}</p>
              <span className="text-[10px] text-apple-gray-400 block pt-1">{formatDate(r.createdAt)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
