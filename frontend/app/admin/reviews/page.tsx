'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Star, ArrowLeft, Loader2 } from 'lucide-react';

export default function AdminReviewsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
      return;
    }
    if (user?.role === 'admin') {
      fetchApi('/admin/reviews')
        .then((res) => {
          if (res.success) setReviews(res.reviews);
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
          Customer Reviews & Ratings Overview
        </h1>
        <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
          Monitor service ratings and feedback left by customers on completed bookings.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-apple-gray-200 shadow-apple-sm overflow-hidden">
        {reviews.length === 0 ? (
          <div className="p-12 text-center text-xs text-apple-gray-400">
            No reviews published yet.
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
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Rating</th>
                  <th className="px-6 py-3.5">Review Feedback</th>
                  <th className="px-6 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-apple-gray-100">
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-apple-gray-50/50">
                    <td className="px-6 py-4 font-bold text-apple-gray-900">#{r.id}</td>
                    <td className="px-6 py-4 font-semibold text-apple-gray-900">#{r.bookingId}</td>
                    <td className="px-6 py-4 font-medium text-apple-gray-900">{r.customerName}</td>
                    <td className="px-6 py-4 text-apple-gray-700">{r.workerName}</td>
                    <td className="px-6 py-4">{r.categoryName}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 font-bold text-amber-700">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>{r.rating} / 5</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-sm">
                      <p className="line-clamp-2 text-apple-gray-800">{r.reviewText}</p>
                    </td>
                    <td className="px-6 py-4 text-apple-gray-400">
                      {formatDate(r.createdAt)}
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
