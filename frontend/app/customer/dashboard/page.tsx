'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { Booking, WorkerCardData, ServiceCategory } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  Search,
  Calendar,
  CreditCard,
  MessageSquareWarning,
  Clock,
  ArrowRight,
  User,
  MapPin,
  Loader2,
  Wrench,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function CustomerDashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [suggestedWorkers, setSuggestedWorkers] = useState<WorkerCardData[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && user.role !== 'customer') {
      if (user.role === 'worker') router.push('/worker/dashboard');
      else router.push('/admin/dashboard');
      return;
    }

    if (user) {
      Promise.all([
        fetchApi('/bookings'),
        fetchApi('/categories'),
        fetchApi('/workers?limit=3&sortBy=rating_desc')
      ])
        .then(([bRes, cRes, wRes]) => {
          if (bRes.success) setBookings(bRes.bookings);
          if (cRes.success) setCategories(cRes.categories);
          if (wRes.success) setSuggestedWorkers(wRes.workers);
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

  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const activeCount = bookings.filter(b => ['accepted', 'in_progress'].includes(b.status)).length;
  const completedCount = bookings.filter(b => b.status === 'completed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome & Search Banner */}
      <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 sm:p-8 shadow-apple-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
            Customer Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-apple-gray-900 tracking-tight">
            Welcome back, {user?.fullName || user?.username}
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500">
            Book trusted local professionals, track active jobs, and manage payments.
          </p>
        </div>

        {/* Quick Search */}
        <div className="w-full md:w-80">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (search.trim()) router.push(`/workers?search=${encodeURIComponent(search.trim())}`);
            }}
            className="relative"
          >
            <Search className="w-4 h-4 text-apple-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Quick search profession or pro..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 rounded-xl border border-apple-gray-200 bg-apple-gray-50 pl-10 pr-4 text-xs text-apple-gray-900 focus:outline-none focus:bg-white focus:border-blue-500 transition-colors"
            />
          </form>
        </div>
      </div>

      {/* KPI Stats overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Pending Requests</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{pendingCount}</div>
          <span className="text-[11px] text-apple-gray-400">Awaiting worker acceptance</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Active Bookings</span>
            <Calendar className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{activeCount}</div>
          <span className="text-[11px] text-apple-gray-400">Accepted or in-progress</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Completed Services</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{completedCount}</div>
          <span className="text-[11px] text-apple-gray-400">Finished repairs & jobs</span>
        </div>
      </div>

      {/* Recent Bookings and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Recent Bookings */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-apple-gray-900">Recent Bookings</h2>
            <Link href="/customer/bookings" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View All ({bookings.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-apple-gray-200 p-8 text-center space-y-3">
              <Calendar className="w-8 h-8 text-apple-gray-300 mx-auto" />
              <p className="text-xs text-apple-gray-500">You haven’t requested any bookings yet.</p>
              <Link href="/workers">
                <Button size="sm">Find a Professional</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-apple-gray-200 p-4 shadow-apple-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-apple-gray-300 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-apple-gray-900">
                        {b.workerName}
                      </span>
                      <span className="text-xs text-apple-gray-400">• {b.categoryName}</span>
                      {getStatusBadge(b.status)}
                    </div>
                    <p className="text-xs text-apple-gray-500 flex items-center gap-2">
                      <span>📅 {formatDate(b.requestedDate)} ({b.requestedTime})</span>
                      <span>• {formatCurrency(b.serviceAmount)}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    {b.status === 'accepted' && b.paymentStatus === 'pending' && (
                      <Link href={`/customer/payment/${b.id}`}>
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-xs gap-1">
                          <CreditCard className="w-3.5 h-3.5" />
                          Pay {formatCurrency(b.serviceAmount)}
                        </Button>
                      </Link>
                    )}
                    <Link href={`/customer/bookings/${b.id}`}>
                      <Button variant="secondary" size="sm" className="text-xs">
                        Details
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Quick Category Shortcuts & Help */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-apple-gray-200 p-5 shadow-apple-sm space-y-4">
            <h3 className="font-semibold text-sm text-apple-gray-900">Quick Services</h3>
            <div className="grid grid-cols-2 gap-2">
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/workers?category=${cat.slug}`}
                  className="p-2.5 rounded-xl border border-apple-gray-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors text-center text-xs font-medium text-apple-gray-800"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-apple-gray-200 p-5 shadow-apple-sm space-y-3">
            <h3 className="font-semibold text-sm text-apple-gray-900">Account & Shortcuts</h3>
            <div className="grid grid-cols-1 gap-2">
              <Link href="/customer/profile">
                <Button variant="secondary" size="sm" className="w-full justify-start gap-2 text-xs">
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  Edit My Profile & Photo
                </Button>
              </Link>
              <Link href="/customer/reviews">
                <Button variant="secondary" size="sm" className="w-full justify-start gap-2 text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  My Reviews & Ratings
                </Button>
              </Link>
              <Link href="/customer/notifications">
                <Button variant="secondary" size="sm" className="w-full justify-start gap-2 text-xs">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  Notifications
                </Button>
              </Link>
              <Link href="/customer/complaints">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-xs">
                  <MessageSquareWarning className="w-3.5 h-3.5 text-amber-600" />
                  Submit Feedback / Complaint
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
