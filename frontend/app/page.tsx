'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { WorkerCard } from '@/components/workers/worker-card';
import { BookingModal } from '@/components/bookings/booking-modal';
import { ServiceCategory, WorkerCardData } from '@/types';
import { fetchApi } from '@/lib/api';
import {
  Search,
  MapPin,
  ArrowRight,
  Shield,
  Clock,
  Sparkles,
  Wrench,
  Zap,
  Hammer,
  Paintbrush,
  Wind,
  Tv,
  CheckCircle2
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [featuredWorkers, setFeaturedWorkers] = useState<WorkerCardData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocality, setSelectedLocality] = useState('');
  const [bookingWorker, setBookingWorker] = useState<WorkerCardData | null>(null);

  useEffect(() => {
    // Fetch categories
    fetchApi('/categories')
      .then(res => {
        if (res.success) setCategories(res.categories);
      })
      .catch(err => console.error(err));

    // Fetch featured workers
    fetchApi('/workers?limit=6&sortBy=rating_desc')
      .then(res => {
        if (res.success) setFeaturedWorkers(res.workers);
      })
      .catch(err => console.error(err));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedLocality.trim()) params.set('locality', selectedLocality.trim());
    router.push(`/workers?${params.toString()}`);
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName?.toLowerCase()) {
      case 'wrench': return <Wrench className="w-5 h-5 text-blue-600" />;
      case 'zap': return <Zap className="w-5 h-5 text-amber-500" />;
      case 'hammer': return <Hammer className="w-5 h-5 text-orange-600" />;
      case 'paintbrush': return <Paintbrush className="w-5 h-5 text-purple-600" />;
      case 'wind': return <Wind className="w-5 h-5 text-cyan-600" />;
      case 'sparkles': return <Sparkles className="w-5 h-5 text-emerald-600" />;
      case 'tv': return <Tv className="w-5 h-5 text-indigo-600" />;
      default: return <Wrench className="w-5 h-5 text-blue-600" />;
    }
  };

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

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Hero Section (Apple Aesthetic) */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden bg-gradient-to-b from-white to-[#F8F9FA] border-b border-apple-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-apple-gray-100 text-apple-gray-800 text-xs font-medium border border-apple-gray-200 shadow-apple-sm">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span>Hubli’s verified local service professionals</span>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-apple-gray-900 leading-[1.1]">
              Find the right professional. <br />
              <span className="text-blue-600">Right around the corner.</span>
            </h1>
            <p className="text-base sm:text-lg text-apple-gray-600 max-w-2xl mx-auto leading-relaxed">
              Connect directly with trusted local service professionals for plumbing, electrical, carpentry, AC repair, and maintenance across Hubli.
            </p>
          </div>

          {/* Quick Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-2xl mx-auto bg-white p-2 rounded-2xl shadow-apple-md border border-apple-gray-200 flex flex-col sm:flex-row items-center gap-2"
          >
            <div className="flex items-center gap-2 px-3 py-1.5 flex-1 w-full sm:w-auto">
              <Search className="w-4 h-4 text-apple-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Search profession (e.g. plumber, electrician)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-sm text-apple-gray-900 placeholder:text-apple-gray-400 focus:outline-none bg-transparent"
              />
            </div>

            <div className="hidden sm:block w-[1px] h-6 bg-apple-gray-200" />

            <div className="flex items-center gap-2 px-3 py-1.5 w-full sm:w-48">
              <MapPin className="w-4 h-4 text-apple-gray-400 shrink-0" />
              <select
                value={selectedLocality}
                onChange={(e) => setSelectedLocality(e.target.value)}
                className="w-full text-sm text-apple-gray-700 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="">All Localities</option>
                {localities.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <Button type="submit" size="md" className="w-full sm:w-auto shrink-0">
              Find Workers
            </Button>
          </form>

          {/* Popular Tag Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-apple-gray-500 pt-2">
            <span>Popular:</span>
            {['Plumber', 'Electrician', 'Carpenter', 'AC Repair', 'Deep Cleaning'].map(tag => (
              <button
                key={tag}
                onClick={() => router.push(`/workers?search=${encodeURIComponent(tag)}`)}
                className="px-2.5 py-1 rounded-lg bg-white border border-apple-gray-200 hover:border-apple-gray-400 text-apple-gray-700 transition-colors shadow-apple-sm"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Service Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-apple-gray-900 tracking-tight">Explore Services</h2>
            <p className="text-sm text-apple-gray-500 mt-1">Select a category to discover nearby specialists</p>
          </div>
          <Link href="/services" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
            <span>All Services</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/workers?category=${cat.slug}`}
              className="bg-white rounded-2xl border border-apple-gray-200 p-4 text-center hover:border-blue-400 hover:shadow-apple-md transition-all duration-200 group flex flex-col items-center justify-center gap-2.5"
            >
              <div className="w-12 h-12 rounded-xl bg-apple-gray-50 border border-apple-gray-200 flex items-center justify-center group-hover:scale-110 transition-transform">
                {getCategoryIcon(cat.icon)}
              </div>
              <div>
                <h3 className="font-semibold text-xs text-apple-gray-900 group-hover:text-blue-600 transition-colors">
                  {cat.name}
                </h3>
                <span className="text-[10px] text-apple-gray-400 font-medium block mt-0.5">
                  {cat.totalWorkers || 0} pros
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Workers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-apple-gray-900 tracking-tight">Top-Rated Professionals</h2>
            <p className="text-sm text-apple-gray-500 mt-1">Highly reviewed service providers in Hubli</p>
          </div>
          <Link href="/workers" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
            <span>View All ({featuredWorkers.length}+)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredWorkers.map((worker) => (
            <WorkerCard
              key={worker.id}
              worker={worker}
              onBook={(w) => setBookingWorker(w)}
            />
          ))}
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-apple-gray-200 p-8 sm:p-12 shadow-apple-sm">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-apple-gray-900 tracking-tight">How It Works</h2>
            <p className="text-sm text-apple-gray-500 mt-2">
              Three straightforward steps to get your home repairs and installations completed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-3 p-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 font-bold text-lg flex items-center justify-center mx-auto">
                1
              </div>
              <h3 className="font-semibold text-base text-apple-gray-900">Discover a Professional</h3>
              <p className="text-xs text-apple-gray-500 leading-relaxed">
                Filter by profession, locality, experience, and pricing. Check real customer reviews and ratings.
              </p>
            </div>

            <div className="text-center space-y-3 p-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 font-bold text-lg flex items-center justify-center mx-auto">
                2
              </div>
              <h3 className="font-semibold text-base text-apple-gray-900">Request a Booking</h3>
              <p className="text-xs text-apple-gray-500 leading-relaxed">
                Select your preferred date, time slot, and describe your service requirements with zero upfront cost.
              </p>
            </div>

            <div className="text-center space-y-3 p-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 font-bold text-lg flex items-center justify-center mx-auto">
                3
              </div>
              <h3 className="font-semibold text-base text-apple-gray-900">Job Done & Settle</h3>
              <p className="text-xs text-apple-gray-500 leading-relaxed">
                Worker accepts, finishes the task, and you can complete simulated payment or pay offline cash.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CTA Banner for Professionals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#171717] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-apple-lg">
          <div className="space-y-2 max-w-xl text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Are you a skilled professional?</h2>
            <p className="text-apple-gray-400 text-sm">
              Create your worker profile in minutes, specify your service rates, and receive booking requests directly from customers in your locality.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/register?role=worker">
              <Button variant="secondary" size="lg" className="bg-white text-black hover:bg-apple-gray-100">
                Join as a Professional
              </Button>
            </Link>
          </div>
        </div>
      </section>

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
