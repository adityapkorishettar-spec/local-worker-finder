'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { NotificationItem } from '@/types';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { Bell, CheckCheck, ArrowLeft, Loader2, ExternalLink } from 'lucide-react';

interface NotificationsViewProps {
  expectedRole: 'customer' | 'worker';
  backHref: string;
}

export function NotificationsView({ expectedRole, backHref }: NotificationsViewProps) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetchApi('/notifications');
      if (res.success) setNotifications(res.notifications);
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
    if (user && user.role !== expectedRole) {
      router.push('/login');
      return;
    }
    if (user) {
      loadNotifications();
    }
  }, [user, authLoading, expectedRole, router, loadNotifications]);

  const markAsRead = async (item: NotificationItem) => {
    try {
      if (!item.isRead) {
        await fetchApi(`/notifications/${item.id}/read`, { method: 'PATCH' });
        setNotifications(prev => prev.map(n => n.id === item.id ? { ...n, isRead: true } : n));
      }
      if (item.link) {
        router.push(item.link);
      }
    } catch (err: any) {
      toast.error(err.message || 'Could not update notification.');
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      const res = await fetchApi('/notifications/read-all', { method: 'PATCH' });
      if (res.success) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        toast.success('All notifications marked as read.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Action failed.');
    } finally {
      setMarkingAll(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => router.push(backHref)}
            className="inline-flex items-center gap-1.5 text-xs text-apple-gray-500 hover:text-apple-gray-900 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
            Notifications
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
            Stay updated on booking responses, payments, and customer feedback.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleMarkAllRead}
            loading={markingAll}
            className="gap-1.5 text-xs self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4 text-blue-600" />
            Mark All Read ({unreadCount})
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-3xl border border-apple-gray-200 p-12 text-center space-y-3">
          <Bell className="w-8 h-8 text-apple-gray-300 mx-auto" />
          <p className="text-xs text-apple-gray-500">You have no notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markAsRead(n)}
              className={`rounded-2xl border p-4 sm:p-5 transition-all cursor-pointer flex items-start justify-between gap-4 ${
                n.isRead
                  ? 'bg-white border-apple-gray-200 hover:border-apple-gray-300'
                  : 'bg-blue-50/40 border-blue-200 shadow-apple-sm hover:border-blue-300'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />}
                  <h3 className="text-sm font-semibold text-apple-gray-900">{n.title}</h3>
                  <Badge variant={n.isRead ? 'neutral' : 'info'}>{n.type || 'general'}</Badge>
                </div>
                <p className="text-xs text-apple-gray-600 leading-relaxed">{n.message}</p>
                <span className="block text-[10px] text-apple-gray-400 pt-1">
                  {formatDate(n.createdAt)}
                </span>
              </div>

              {n.link && (
                <ExternalLink className="w-4 h-4 text-apple-gray-400 shrink-0 mt-1" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
