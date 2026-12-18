'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Wrench, Shield, User, Briefcase, AlertCircle, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  // Aditya K is configured as the default login profile
  const [username, setUsername] = useState('aditya_k');
  const [password, setPassword] = useState('Customer@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = await login({ username, password });
      if (user.role === 'admin') router.push('/admin/dashboard');
      else if (user.role === 'worker') router.push('/worker/dashboard');
      else router.push('/customer/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setLoading(true);
    setError('');
    try {
      const user = await login({ username: u, password: p });
      if (user.role === 'admin') router.push('/admin/dashboard');
      else if (user.role === 'worker') router.push('/worker/dashboard');
      else router.push('/customer/dashboard');
    } catch (err: any) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#171717] text-white flex items-center justify-center mx-auto shadow-apple-sm">
          <Wrench className="w-6 h-6 text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-apple-gray-900">Sign in to your account</h2>
        <p className="text-xs text-apple-gray-500">
          Enter your credentials to access your personalized role dashboard.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-apple-md rounded-3xl border border-apple-gray-200 sm:px-10 space-y-6">
          {/* Default user banner */}
          <div className="p-3 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
              <div>
                <span className="font-semibold block">Default Profile: Aditya K</span>
                <span className="text-[11px] text-blue-700">Customer account in Hubli pre-filled below</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleQuickLogin('aditya_k', 'Customer@123')}
              className="text-[11px] font-bold text-blue-700 bg-white px-2.5 py-1 rounded-lg border border-blue-200 shadow-apple-sm hover:bg-blue-50 transition-colors"
            >
              Log In Now
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Username"
              id="username"
              type="text"
              placeholder="e.g. aditya_k, rajesh_plumber, or admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <Input
              label="Password"
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button type="submit" className="w-full" size="md" loading={loading}>
              Sign In as {username === 'aditya_k' ? 'Aditya K' : username || 'User'}
            </Button>
          </form>

          {/* Quick Demo Access Bar for Project Evaluators */}
          <div className="pt-4 border-t border-apple-gray-100 space-y-3">
            <span className="text-[11px] font-semibold text-apple-gray-400 uppercase tracking-wider block text-center">
              1-Click Demo Evaluation Profiles
            </span>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('aditya_k', 'Customer@123')}
                className="p-2.5 rounded-xl border-2 border-blue-500 bg-blue-50/50 hover:bg-blue-100/60 transition-all text-center flex flex-col items-center gap-1 group shadow-apple-sm"
              >
                <User className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold text-blue-900">Aditya K</span>
                <span className="text-[9px] text-blue-600 font-medium">Default Customer</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('rajesh_plumber', 'Worker@123')}
                className="p-2.5 rounded-xl border border-apple-gray-200 hover:border-amber-400 hover:bg-amber-50/50 transition-all text-center flex flex-col items-center gap-1 group"
              >
                <Briefcase className="w-4 h-4 text-amber-600 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold text-apple-gray-800">Worker</span>
                <span className="text-[9px] text-apple-gray-400">Rajesh Plumber</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin', 'Admin@123')}
                className="p-2.5 rounded-xl border border-apple-gray-200 hover:border-emerald-400 hover:bg-emerald-50/50 transition-all text-center flex flex-col items-center gap-1 group"
              >
                <Shield className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold text-apple-gray-800">Admin</span>
                <span className="text-[9px] text-apple-gray-400">Master Panel</span>
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-apple-gray-500 pt-2">
            Don’t have an account?{' '}
            <Link href="/register" className="font-semibold text-blue-600 hover:text-blue-700">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
