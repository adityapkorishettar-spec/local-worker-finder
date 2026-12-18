'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { fetchApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { WorkerCardData, Review } from '@/types';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { BookingModal } from '@/components/bookings/booking-modal';
import {
  Star,
  MapPin,
  Briefcase,
  Phone,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  AlertCircle
} from 'lucide-react';

export default function WorkerProfilePage() {
  const params = useParams();
  const router = useRouter();
  const workerId = params.id as string;

  const [worker, setWorker] = useState<(WorkerCardData & { reviews: Review[] }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  useEffect(() => {
    if (!workerId) return;
    setLoading(true);
    fetchApi(`/workers/${workerId}`)
      .then((res) => {
        if (res.success && res.worker) {
          setWorker(res.worker);
        } else {
          setError('Worker profile not found.');
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to load profile.');
      })
      .finally(() => setLoading(false));
  }, [workerId]);

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
      </div>
    );
  }

  if (error || !worker) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-apple-gray-900">Profile Not Found</h2>
        <p className="text-xs text-apple-gray-500">{error || 'This service professional does not exist or is inactive.'}</p>
        <Button variant="outline" size="sm" onClick={() => router.push('/workers')}>
          Back to Search
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-apple-gray-500 hover:text-apple-gray-900 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to listings
      </button>

      {/* Main Profile Header Card */}
      <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 sm:p-8 shadow-apple-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-5">
          <Avatar name={worker.fullName} src={worker.profileImage} size="xl" />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-apple-gray-900 tracking-tight">
                {worker.fullName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                {worker.categoryName}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-apple-gray-500">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-apple-gray-400" />
                {worker.locality}, {worker.city}
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-apple-gray-400" />
                {worker.experienceYears} Years Experience
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-lg text-xs font-semibold text-amber-800">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span>{Number(worker.averageRating) > 0 ? Number(worker.averageRating).toFixed(1) : 'New'}</span>
              </div>
              <span className="text-xs text-apple-gray-500">
                Based on {worker.totalReviews || 0} customer {Number(worker.totalReviews) === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="flex flex-col sm:flex-row md:flex-col items-stretch md:items-end gap-3 w-full md:w-auto shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-apple-gray-100">
          <div className="text-left md:text-right">
            <span className="text-xs text-apple-gray-400 uppercase font-medium">
              {worker.pricingType === 'starting' ? 'Starting Rate' : 'Fixed Rate'}
            </span>
            <div className="text-2xl font-bold text-apple-gray-900">
              {formatCurrency(worker.servicePrice)}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`tel:${worker.phone}`}
              className="flex-1 md:flex-initial"
            >
              <Button variant="secondary" size="md" className="gap-2 w-full">
                <Phone className="w-4 h-4 text-apple-gray-600" />
                <span>Call {worker.phone}</span>
              </Button>
            </a>

            <Button
              size="md"
              className="gap-2 flex-1 md:flex-initial"
              onClick={() => setIsBookingOpen(true)}
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Grid: Description & Reviews */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left 2 Cols: Details & Reviews */}
        <div className="md:col-span-2 space-y-8">
          {/* About */}
          <div className="bg-white rounded-2xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-3">
            <h2 className="text-lg font-semibold text-apple-gray-900">Professional Overview</h2>
            <p className="text-sm text-apple-gray-600 leading-relaxed whitespace-pre-line">
              {worker.description}
            </p>
          </div>

          {/* Customer Reviews Section */}
          <div className="bg-white rounded-2xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-6">
            <div className="flex items-center justify-between border-b border-apple-gray-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-apple-gray-900">Customer Reviews</h2>
                <p className="text-xs text-apple-gray-500 mt-0.5">Authentic feedback from verified completed bookings</p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-apple-gray-100 rounded-lg text-apple-gray-700">
                {worker.reviews?.length || 0} {(worker.reviews?.length || 0) === 1 ? 'review' : 'reviews'}
              </span>
            </div>

            {(!worker.reviews || worker.reviews.length === 0) ? (
              <p className="text-xs text-apple-gray-400 py-4 text-center">
                No customer reviews yet. Be the first to book and leave a review!
              </p>
            ) : (
              <div className="space-y-4">
                {worker.reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl bg-apple-gray-50/70 border border-apple-gray-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-apple-gray-900">{rev.customerName}</span>
                        {rev.customerCity && (
                          <span className="text-[10px] text-apple-gray-400">({rev.customerCity})</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'fill-amber-400 text-amber-500' : 'text-apple-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-apple-gray-600 leading-relaxed">{rev.reviewText}</p>
                    <span className="text-[10px] text-apple-gray-400 block">{formatDate(rev.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Quick Info Card */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-4">
            <h3 className="font-semibold text-sm text-apple-gray-900">Service Coverage</h3>
            <div className="space-y-3 text-xs text-apple-gray-600">
              <div className="flex items-center justify-between py-1.5 border-b border-apple-gray-100">
                <span className="text-apple-gray-400">City</span>
                <span className="font-medium text-apple-gray-900">{worker.city}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-apple-gray-100">
                <span className="text-apple-gray-400">Primary Locality</span>
                <span className="font-medium text-apple-gray-900">{worker.locality}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-apple-gray-100">
                <span className="text-apple-gray-400">PIN Code</span>
                <span className="font-medium text-apple-gray-900">{worker.pincode}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-apple-gray-100">
                <span className="text-apple-gray-400">Pricing Model</span>
                <span className="font-medium text-apple-gray-900 capitalize">{worker.pricingType}</span>
              </div>
            </div>

            <div className="pt-2">
              <Button className="w-full" onClick={() => setIsBookingOpen(true)}>
                Schedule Service
              </Button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 text-xs text-blue-900 space-y-2">
            <h4 className="font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
              Direct Communication
            </h4>
            <p className="text-[11px] leading-relaxed text-blue-800">
              You can contact the worker directly by phone call before or after requesting a booking to discuss details.
            </p>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        worker={worker}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
    </div>
  );
}
