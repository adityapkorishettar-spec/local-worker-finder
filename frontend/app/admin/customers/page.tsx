'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, ArrowLeft, Loader2, UserX, UserCheck } from 'lucide-react';

export default function AdminCustomersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadCustomers = async () => {
    try {
      const res = await fetchApi(`/admin/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`);
      if (res.success) setCustomers(res.customers);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
      return;
    }
    if (user?.role === 'admin') {
      loadCustomers();
    }
  }, [user, authLoading, router]);

  const toggleStatus = async (userId: number) => {
    try {
      const res = await fetchApi(`/admin/users/${userId}/toggle-status`, { method: 'PATCH' });
      if (res.success) {
        setCustomers(prev => prev.map(c => c.id === userId ? { ...c, isActive: res.isActive } : c));
      }
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="inline-flex items-center gap-1.5 text-xs text-apple-gray-500 hover:text-apple-gray-900 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
            Customer Account Moderation
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
            Manage registered consumer profiles, view total orders, and enable/disable account access.
          </p>
        </div>

        {/* Search */}
        <div className="w-full sm:w-72">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadCustomers();
            }}
            className="relative"
          >
            <Search className="w-4 h-4 text-apple-gray-400 absolute left-3 top-3" />
            <Input
              placeholder="Search name, phone, locality..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 text-xs"
            />
          </form>
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-apple-gray-200 shadow-apple-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-apple-gray-600">
              <thead className="bg-apple-gray-50 text-apple-gray-500 uppercase text-[10px] tracking-wider border-b border-apple-gray-100">
                <tr>
                  <th className="px-6 py-3.5">User</th>
                  <th className="px-6 py-3.5">Phone & Email</th>
                  <th className="px-6 py-3.5">Locality / City</th>
                  <th className="px-6 py-3.5">Total Bookings</th>
                  <th className="px-6 py-3.5">Joined Date</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-apple-gray-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-apple-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-apple-gray-900">{c.fullName}</div>
                      <div className="text-[11px] text-apple-gray-400 font-mono">@{c.username}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-apple-gray-900">{c.phone}</div>
                      <div className="text-[11px] text-apple-gray-400">{c.email || 'No email provided'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div>{c.locality}</div>
                      <div className="text-[11px] text-apple-gray-400">{c.city} - {c.pincode}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-apple-gray-900">{c.totalBookings}</td>
                    <td className="px-6 py-4 text-apple-gray-500">{formatDate(c.createdAt)}</td>
                    <td className="px-6 py-4">
                      <Badge variant={c.isActive ? 'success' : 'error'}>
                        {c.isActive ? 'Active' : 'Deactivated'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        variant={c.isActive ? 'ghost' : 'outline'}
                        size="sm"
                        onClick={() => toggleStatus(c.id)}
                        className={`text-xs gap-1 ${c.isActive ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-700'}`}
                      >
                        {c.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        {c.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
