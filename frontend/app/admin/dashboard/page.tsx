'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { DashboardStats } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  Briefcase,
  Calendar,
  CreditCard,
  MessageSquareWarning,
  CheckCircle2,
  Clock,
  Layers,
  ArrowRight,
  ShieldCheck,
  Loader2,
  Activity
} from 'lucide-react';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user && user.role !== 'admin') {
      router.push('/login');
      return;
    }
    if (user) {
      fetchApi('/admin/stats')
        .then((res) => {
          if (res.success) setStats(res.stats);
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
      {/* Header */}
      <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 sm:p-8 shadow-apple-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
              Administrator Control Center
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-apple-gray-900 mt-1">
            Platform Operations Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500">
            Real-time database metrics, user moderation, booking oversight, and customer complaints.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/customers">
            <Button variant="secondary" size="sm">Manage Customers</Button>
          </Link>
          <Link href="/admin/workers">
            <Button variant="secondary" size="sm">Manage Workers</Button>
          </Link>
          <Link href="/admin/complaints">
            <Button variant="secondary" size="sm" className="gap-1">
              <MessageSquareWarning className="w-3.5 h-3.5 text-amber-500" />
              <span>Complaints ({stats?.openComplaints || 0})</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid (All Live from MySQL Database) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Registered Customers</span>
            <Users className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{stats?.totalCustomers || 0}</div>
          <span className="text-[10px] text-apple-gray-400">Total consumer accounts</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Registered Workers</span>
            <Briefcase className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{stats?.totalWorkers || 0}</div>
          <span className="text-[10px] text-apple-gray-400">Active professionals</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Total Bookings</span>
            <Calendar className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{stats?.totalBookings || 0}</div>
          <span className="text-[10px] text-emerald-600 font-medium">
            {stats?.completedBookings || 0} completed
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-apple-gray-200 shadow-apple-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-apple-gray-500">
            <span>Platform Revenue</span>
            <CreditCard className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-apple-gray-900">{formatCurrency(stats?.totalRevenue || 0)}</div>
          <span className="text-[10px] text-apple-gray-400">{stats?.totalPayments || 0} recorded payments</span>
        </div>
      </div>

      {/* Secondary Status Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-4 bg-white rounded-2xl border border-apple-gray-200 flex items-center justify-between">
          <span className="text-apple-gray-500">Pending Bookings</span>
          <span className="font-bold text-amber-600">{stats?.pendingBookings || 0}</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-apple-gray-200 flex items-center justify-between">
          <span className="text-apple-gray-500">Confirmed / In-Progress</span>
          <span className="font-bold text-blue-600">{stats?.acceptedBookings || 0}</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-apple-gray-200 flex items-center justify-between">
          <span className="text-apple-gray-500">Online vs Cash Ratio</span>
          <span className="font-bold text-apple-gray-800">{stats?.onlinePaymentCount || 0} : {stats?.cashPaymentCount || 0}</span>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-apple-gray-200 flex items-center justify-between">
          <span className="text-apple-gray-500">Unresolved Complaints</span>
          <span className="font-bold text-rose-600">{stats?.openComplaints || 0}</span>
        </div>
      </div>

      {/* Two Columns: Recent Bookings & Recent Complaints */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Recent Bookings */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-apple-gray-900">Recent Platform Bookings</h2>
            <Link href="/admin/bookings" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-3xl border border-apple-gray-200 shadow-apple-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-apple-gray-600">
                <thead className="bg-apple-gray-50 text-apple-gray-500 uppercase text-[10px] tracking-wider border-b border-apple-gray-100">
                  <tr>
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Technician</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-apple-gray-100">
                  {stats?.recentBookings?.map((b) => (
                    <tr key={b.id} className="hover:bg-apple-gray-50/50">
                      <td className="px-5 py-3 font-semibold text-apple-gray-900">#{b.id}</td>
                      <td className="px-5 py-3 font-medium text-apple-gray-900">{b.customerName}</td>
                      <td className="px-5 py-3 text-apple-gray-700">{b.workerName}</td>
                      <td className="px-5 py-3">{b.categoryName}</td>
                      <td className="px-5 py-3 font-bold text-apple-gray-900">{formatCurrency(b.serviceAmount)}</td>
                      <td className="px-5 py-3">
                        <Badge
                          variant={
                            b.status === 'completed' ? 'success' :
                            b.status === 'accepted' ? 'info' :
                            b.status === 'pending' ? 'warning' : 'neutral'
                          }
                        >
                          {b.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Recent Complaints & Category Control */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-apple-gray-900">Recent Complaints</h3>
              <Link href="/admin/complaints" className="text-xs font-semibold text-blue-600 hover:underline">
                Manage
              </Link>
            </div>

            {(!stats?.recentComplaints || stats.recentComplaints.length === 0) ? (
              <p className="text-xs text-apple-gray-400 py-4 text-center">No open complaints reported.</p>
            ) : (
              <div className="space-y-3">
                {stats.recentComplaints.map((c) => (
                  <div key={c.id} className="p-3 rounded-2xl bg-apple-gray-50 border border-apple-gray-100 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-apple-gray-900">{c.customerName}</span>
                      <Badge variant={c.status === 'resolved' ? 'success' : 'warning'}>
                        {c.status}
                      </Badge>
                    </div>
                    <p className="text-apple-gray-600 line-clamp-1">{c.subject}</p>
                    <span className="text-[10px] text-apple-gray-400 block">{formatDate(c.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Admin Actions */}
          <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-3">
            <h3 className="font-semibold text-sm text-apple-gray-900">Administrative Tools</h3>
            <div className="space-y-2">
              <Link href="/admin/categories" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-xs">
                  <Layers className="w-4 h-4 text-blue-600" />
                  Service Categories Management
                </Button>
              </Link>
              <Link href="/admin/payments" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-xs">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  All Payment Records
                </Button>
              </Link>
              <Link href="/admin/reviews" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-xs">
                  <Activity className="w-4 h-4 text-amber-600" />
                  Customer Feedback & Reviews
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
