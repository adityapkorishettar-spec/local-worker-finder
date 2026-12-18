'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { WorkerCard } from '@/components/workers/worker-card';
import { BookingModal } from '@/components/bookings/booking-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WorkerCardData, ServiceCategory } from '@/types';
import { fetchApi } from '@/lib/api';
import { Search, Filter, RotateCcw, SlidersHorizontal, Loader2, AlertCircle } from 'lucide-react';

function WorkersSearchContent() {
  const searchParams = useSearchParams();

  const [workers, setWorkers] = useState<WorkerCardData[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingWorker, setBookingWorker] = useState<WorkerCardData | null>(null);

  // Search & Filter state
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [locality, setLocality] = useState(searchParams.get('locality') || '');
  const [minExperience, setMinExperience] = useState(searchParams.get('minExperience') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'rating_desc');

  const localities = [
    'Vidyanagar',
    'Gokul Road',
    'Keshwapur',
    'Shirur Park',
    'Navanagar',
    'Deshpande Nagar',
    'Akshay Park',
    'Unkal',
    'Old Hubli',
    'Bengeri'
  ];

  // Fetch categories
  useEffect(() => {
    fetchApi('/categories')
      .then(res => {
        if (res.success) setCategories(res.categories);
      })
      .catch(err => console.error(err));
  }, []);

  const loadWorkers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category.trim()) params.set('category', category.trim());
      if (locality.trim()) params.set('locality', locality.trim());
      if (minExperience) params.set('minExperience', minExperience);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (sortBy) params.set('sortBy', sortBy);

      const res = await fetchApi(`/workers?${params.toString()}`);
      if (res.success) {
        setWorkers(res.workers);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category, locality, minExperience, maxPrice, sortBy]);

  useEffect(() => {
    loadWorkers();
  }, [loadWorkers]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('');
    setLocality('');
    setMinExperience('');
    setMaxPrice('');
    setSortBy('rating_desc');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-apple-gray-900">Discover Local Professionals</h1>
        <p className="text-sm text-apple-gray-500 mt-1">
          Browse skilled workers in Hubli with verified experience, upfront pricing, and real customer reviews.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-apple-gray-400 absolute left-3.5 top-3" />
            <Input
              placeholder="Search by worker name, keyword, or service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Dropdown */}
          <div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Locality Dropdown */}
          <div>
            <select
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 cursor-pointer"
            >
              <option value="">All Localities</option>
              {localities.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Secondary Filters row */}
        <div className="pt-3 border-t border-apple-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-apple-gray-500 font-medium">Min Exp:</span>
              <select
                value={minExperience}
                onChange={(e) => setMinExperience(e.target.value)}
                className="h-8 rounded-lg border border-apple-gray-200 px-2 text-xs bg-white text-apple-gray-800"
              >
                <option value="">Any</option>
                <option value="3">3+ Years</option>
                <option value="5">5+ Years</option>
                <option value="8">8+ Years</option>
                <option value="10">10+ Years</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-apple-gray-500 font-medium">Max Price:</span>
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="h-8 rounded-lg border border-apple-gray-200 px-2 text-xs bg-white text-apple-gray-800"
              >
                <option value="">Any</option>
                <option value="350">Up to ₹350</option>
                <option value="500">Up to ₹500</option>
                <option value="800">Up to ₹800</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-apple-gray-500 font-medium">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-8 rounded-lg border border-apple-gray-200 px-2 text-xs bg-white text-apple-gray-800"
              >
                <option value="rating_desc">Highest Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="exp_desc">Most Experienced</option>
              </select>
            </div>
          </div>

          <Button variant="ghost" size="sm" onClick={handleResetFilters} className="text-xs gap-1 text-apple-gray-500">
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </Button>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-apple-gray-500">
        <span>Showing <strong>{workers.length}</strong> available {workers.length === 1 ? 'professional' : 'professionals'} in Hubli</span>
      </div>

      {/* Workers Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
          <p className="text-xs text-apple-gray-400 mt-2">Searching database...</p>
        </div>
      ) : workers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-apple-gray-200 p-12 text-center max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-apple-gray-100 text-apple-gray-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-base text-apple-gray-900">No matching professionals found</h3>
          <p className="text-xs text-apple-gray-500">
            Try adjusting your category, locality, or price filters to see more results.
          </p>
          <Button variant="outline" size="sm" onClick={handleResetFilters}>
            Clear All Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {workers.map((worker) => (
            <WorkerCard
              key={worker.id}
              worker={worker}
              onBook={(w) => setBookingWorker(w)}
            />
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {bookingWorker && (
        <BookingModal
          worker={bookingWorker}
          isOpen={Boolean(bookingWorker)}
          onClose={() => setBookingWorker(null)}
        />
      )}
    </div>
  );
}

export default function WorkersPage() {
  return (
    <Suspense fallback={
      <div className="py-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
      </div>
    }>
      <WorkersSearchContent />
    </Suspense>
  );
}
