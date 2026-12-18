'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { NotificationItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import {
  Wrench,
  LogOut,
  Calendar,
  Layers,
  Menu,
  X,
  ShieldCheck,
  Compass,
  Bell,
  Star,
  User as UserIcon
} from 'lucide-react';

export function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      return;
    }
    try {
      const res = await fetchApi('/notifications');
      if (res.success) setNotifications(res.notifications);
    } catch {
      // silent ignore on nav polling
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'worker') return '/worker/dashboard';
    return '/customer/dashboard';
  };

  const getProfileLink = () => {
    if (!user) return '/login';
    if (user.role === 'worker') return '/worker/profile';
    if (user.role === 'customer') return '/customer/profile';
    return '/admin/dashboard';
  };

  const getNotificationsLink = () => {
    if (!user) return '/login';
    if (user.role === 'worker') return '/worker/notifications';
    if (user.role === 'customer') return '/customer/notifications';
    return '/admin/dashboard';
  };

  const handleNotificationClick = async (item: NotificationItem) => {
    setNotifOpen(false);
    if (!item.isRead) {
      try {
        await fetchApi(`/notifications/${item.id}/read`, { method: 'PATCH' });
        setNotifications(prev => prev.map(n => n.id === item.id ? { ...n, isRead: true } : n));
      } catch {
        // ignore
      }
    }
    if (item.link) {
      router.push(item.link);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/85 border-b border-apple-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-[#171717] text-white flex items-center justify-center transition-transform group-hover:scale-105 shadow-apple-sm">
            <Wrench className="w-5 h-5 text-blue-400" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-base text-apple-gray-900 tracking-tight leading-tight">
              Local Worker Finder
            </span>
            <span className="text-[10px] text-apple-gray-500 font-medium tracking-wide uppercase">
              Hubli Services
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-apple-gray-600">
          <Link href="/workers" className="hover:text-apple-gray-900 transition-colors flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-apple-gray-400" />
            Find Workers
          </Link>
          <Link href="/services" className="hover:text-apple-gray-900 transition-colors flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-apple-gray-400" />
            Services
          </Link>
          {user && (
            <Link href={getDashboardLink()} className="hover:text-apple-gray-900 transition-colors">
              Dashboard
            </Link>
          )}
          {user?.role === 'customer' && (
            <>
              <Link href="/customer/bookings" className="hover:text-apple-gray-900 transition-colors flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-apple-gray-400" />
                My Bookings
              </Link>
              <Link href="/customer/reviews" className="hover:text-apple-gray-900 transition-colors flex items-center gap-1.5">
                <Star className="w-4 h-4 text-apple-gray-400" />
                Reviews
              </Link>
            </>
          )}
          {user?.role === 'worker' && (
            <Link href="/worker/bookings" className="hover:text-apple-gray-900 transition-colors flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-apple-gray-400" />
              Booking Requests
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link href="/admin/dashboard" className="text-blue-600 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" />
              Admin Portal
            </Link>
          )}
        </nav>

        {/* Right CTA / Auth controls */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2.5">
              {/* Notification Bell */}
              {user.role !== 'admin' && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(!notifOpen);
                      if (!notifOpen) loadNotifications();
                    }}
                    className="relative p-2 rounded-xl text-apple-gray-500 hover:text-apple-gray-900 hover:bg-apple-gray-100 transition-colors"
                    aria-label="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-apple-gray-200 shadow-apple-lg overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-apple-gray-100 flex items-center justify-between">
                        <span className="text-xs font-semibold text-apple-gray-900">
                          Notifications ({unreadCount} unread)
                        </span>
                        <Link
                          href={getNotificationsLink()}
                          onClick={() => setNotifOpen(false)}
                          className="text-[11px] font-semibold text-blue-600 hover:underline"
                        >
                          View All
                        </Link>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-apple-gray-100">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-xs text-apple-gray-400">
                            No notifications yet.
                          </div>
                        ) : (
                          notifications.slice(0, 5).map(n => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => handleNotificationClick(n)}
                              className={`w-full text-left px-4 py-3 hover:bg-apple-gray-50 transition-colors space-y-0.5 ${
                                !n.isRead ? 'bg-blue-50/40' : ''
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                {!n.isRead && <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />}
                                <span className="text-xs font-semibold text-apple-gray-900 truncate">
                                  {n.title}
                                </span>
                              </div>
                              <p className="text-[11px] text-apple-gray-500 line-clamp-2">{n.message}</p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <Link href={getProfileLink()}>
                <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-apple-gray-100 hover:bg-apple-gray-200 transition-colors text-xs font-medium text-apple-gray-800">
                  <Avatar
                    name={user.fullName || user.username}
                    src={user.profile?.profile_image || user.profile?.profileImage}
                    size="sm"
                    className="!w-6 !h-6 !text-[10px]"
                  />
                  <span>{user.fullName || user.username}</span>
                  <span className="capitalize text-[10px] px-1.5 py-0.5 rounded bg-white font-semibold text-apple-gray-600 border border-apple-gray-200">
                    {user.role}
                  </span>
                </div>
              </Link>
              <Button variant="ghost" size="sm" onClick={() => logout()} title="Log out">
                <LogOut className="w-4 h-4 text-apple-gray-500" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-apple-gray-600 hover:text-apple-gray-900"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-apple-gray-200 bg-white px-4 py-4 space-y-2.5">
          <Link
            href="/workers"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-apple-gray-700 py-1"
          >
            Find Workers
          </Link>
          <Link
            href="/services"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-apple-gray-700 py-1"
          >
            Services
          </Link>
          {user && (
            <>
              <Link
                href={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-medium text-apple-gray-700 py-1"
              >
                Dashboard ({user.role})
              </Link>
              {user.role !== 'admin' && (
                <>
                  <Link
                    href={getProfileLink()}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm font-medium text-apple-gray-700 py-1"
                  >
                    My Profile
                  </Link>
                  <Link
                    href={getNotificationsLink()}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm font-medium text-apple-gray-700 py-1"
                  >
                    Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                  </Link>
                </>
              )}
              {user.role === 'customer' && (
                <>
                  <Link
                    href="/customer/bookings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm font-medium text-apple-gray-700 py-1"
                  >
                    My Bookings
                  </Link>
                  <Link
                    href="/customer/reviews"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm font-medium text-apple-gray-700 py-1"
                  >
                    My Reviews
                  </Link>
                </>
              )}
              {user.role === 'worker' && (
                <Link
                  href="/worker/bookings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm font-medium text-apple-gray-700 py-1"
                >
                  Booking Requests
                </Link>
              )}
            </>
          )}
          <div className="pt-2 border-t border-apple-gray-100 flex items-center justify-between">
            {user ? (
              <Button variant="secondary" size="sm" onClick={() => logout()} className="w-full">
                Log Out ({user.username})
              </Button>
            ) : (
              <div className="flex items-center gap-2 w-full">
                <Link href="/login" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    Log in
                  </Button>
                </Link>
                <Link href="/register" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" size="sm" className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
