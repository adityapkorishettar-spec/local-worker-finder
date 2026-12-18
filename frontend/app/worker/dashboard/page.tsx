'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { Booking } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Briefcase,
  Calendar,
  CreditCard,
  Star,
  CheckCircle2,
  Clock,
  ArrowRight,
  Phone,
  User,
  Loader2,
  AlertCircle
} from 'lucide-react';

export default function WorkerDashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user && user.role !== 'worker') {
      if (user.role === 'customer') router.push('/customer/dashboard');
      else router.push('/admin/dashboard');
      return;
    }
    if (user) {
      fetchApi('/bookings')
        .then((res) => {
          if (res.success) setBookings(res.bookings);
        })
        .catch((err) => console.error(err))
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

  const pendingRequests = bookings.filter(b => b.status === 'pending');
  const activeBookings = bookings.filter(b => ['accepted', 'in_progress'].includes(b.status));
  const completedJobs = bookings.filter(b => b.status === 'completed');
  const totalEarnings = completedJobs.reduce((acc, b) => acc + Number(b.serviceAmount), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 sm:p-8 shadow-apple-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">
              Professional Portal
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-apple-gray-100 font-medium text-apple-gray-700">
              {user?.profile?.category_name || 'Skilled Service Provider'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-apple-gray-900 tracking-tight">
            Welcome, {user?.fullName || user?.username}
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500">
            Manage your service appointments, accept customer requests, and track earnings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/worker/bookings">
            <Button size="md" className="gap-2">
              <Calendar className="w-4 h-4" />
              <span>Incoming Requests ({pendingRequests.length})</span>
            </Button>
          </Link>
          <Link href="/worker/profile">
            <Button variant="secondary" size="md">
              Edit Rates & Profile
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Pending Requests</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{pendingRequests.length}</div>
          <span className="text-[11px] text-amber-600 font-medium">Requires your response</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Confirmed / Active</span>
            <Calendar className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{activeBookings.length}</div>
          <span className="text-[11px] text-apple-gray-400">Scheduled for service</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Completed Jobs</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{completedJobs.length}</div>
          <span className="text-[11px] text-apple-gray-400">Successfully delivered</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Recorded Revenue</span>
            <CreditCard className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{formatCurrency(totalEarnings)}</div>
          <span className="text-[11px] text-apple-gray-400">Paid online or offline</span>
        </div>
      </div>

      {/* Main Sections: Pending Requests alert + Active Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Incoming Requests & Active Jobs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pending Alerts */}
          {pendingRequests.length > 0 && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  <h3 className="font-semibold text-sm text-amber-950">
                    Incoming Booking Requests ({pendingRequests.length})
                  </h3>
                </div>
                <Link href="/worker/bookings" className="text-xs font-semibold text-amber-800 hover:underline">
                  Manage in Bookings
                </Link>
              </div>

              <div className="space-y-3">
                {pendingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-amber-200 p-4 shadow-apple-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-apple-gray-900">{req.customerName}</span>
                        <span className="text-xs text-apple-gray-400">({req.customerLocality})</span>
                      </div>
                      <p className="text-xs text-apple-gray-600 line-clamp-1">{req.serviceDescription}</p>
                      <div className="flex items-center gap-3 text-[11px] text-apple-gray-500">
                        <span>📅 {formatDate(req.requestedDate)}</span>
                        <span>⏰ {req.requestedTime}</span>
                        <span className="font-bold text-apple-gray-900">{formatCurrency(req.serviceAmount)}</span>
                      </div>
                    </div>

                    <Link href={`/worker/bookings/${req.id}`}>
                      <Button size="sm" className="text-xs shrink-0">
                        Review Request
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Bookings List */}
          <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-apple-gray-900">Active Service Schedule</h2>
              <Link href="/worker/bookings" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
                All Bookings <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activeBookings.length === 0 ? (
              <p className="text-xs text-apple-gray-400 py-6 text-center">
                No active appointments scheduled right now.
              </p>
            ) : (
              <div className="space-y-3">
                {activeBookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl border border-apple-gray-100 bg-apple-gray-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-apple-gray-900">{b.customerName}</span>
                        <Badge variant={b.status === 'in_progress' ? 'warning' : 'info'}>
                          {b.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-apple-gray-600">{b.serviceDescription}</p>
                      <p className="text-[11px] text-apple-gray-500">
                        📍 {b.customerAddress} • 📞 <a href={`tel:${b.customerPhone}`} className="text-blue-600 font-medium">{b.customerPhone}</a>
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-apple-gray-900 block">{formatCurrency(b.serviceAmount)}</span>
                      <Link href={`/worker/bookings/${b.id}`}>
                        <Button variant="secondary" size="sm" className="text-xs mt-1">
                          Manage Job
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Profile Card & Direct Links */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-4">
            <h3 className="font-semibold text-sm text-apple-gray-900">Your Public Profile</h3>
            <div className="space-y-2 text-xs text-apple-gray-600">
              <div className="flex justify-between py-1.5 border-b border-apple-gray-100">
                <span className="text-apple-gray-400">Category:</span>
                <span className="font-medium text-apple-gray-900">{user?.profile?.category_name}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-apple-gray-100">
                <span className="text-apple-gray-400">Current Rate:</span>
                <span className="font-bold text-apple-gray-900">{formatCurrency(user?.profile?.service_price || 0)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-apple-gray-100">
                <span className="text-apple-gray-400">Experience:</span>
                <span className="font-medium text-apple-gray-900">{user?.profile?.experience_years} Years</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-apple-gray-100">
                <span className="text-apple-gray-400">Locality:</span>
                <span className="font-medium text-apple-gray-900">{user?.profile?.locality}, {user?.profile?.city}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-apple-gray-100">
                <span className="text-apple-gray-400">Average Rating:</span>
                <span className="font-semibold text-amber-600 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  {Number(user?.profile?.average_rating || 0).toFixed(1)} ({user?.profile?.total_reviews || 0})
                </span>
              </div>
            </div>

            <Link href="/worker/profile" className="block pt-2">
              <Button variant="outline" size="sm" className="w-full">
                Edit Professional Profile
              </Button>
            </Link>
          </div>

          <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-3">
            <h3 className="font-semibold text-sm text-apple-gray-900">Customer Reviews</h3>
            <p className="text-xs text-apple-gray-500 leading-relaxed">
              Read authentic feedback and ratings left by verified customers upon completing repair bookings.
            </p>
            <Link href="/worker/reviews">
              <Button variant="secondary" size="sm" className="w-full gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-500" />
                View Customer Reviews
              </Button>
            </Link>
            <Link href="/worker/notifications" className="block">
              <Button variant="outline" size="sm" className="w-full gap-1.5">
                View Notifications
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
