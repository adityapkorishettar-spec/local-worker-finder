'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchApi } from '@/lib/api';
import { ServiceCategory } from '@/types';
import { User, Briefcase, AlertCircle, Camera } from 'lucide-react';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();

  const [role, setRole] = useState<'customer' | 'worker'>(
    searchParams.get('role') === 'worker' ? 'worker' : 'customer'
  );

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Shared fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Hubli');
  const [locality, setLocality] = useState('');
  const [pincode, setPincode] = useState('');

  // Customer specific
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // Worker specific
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [experienceYears, setExperienceYears] = useState<number | ''>('');
  const [pricingType, setPricingType] = useState<'starting' | 'fixed'>('starting');
  const [servicePrice, setServicePrice] = useState<number | ''>('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchApi('/categories')
      .then(res => {
        if (res.success && res.categories.length > 0) {
          setCategories(res.categories);
          setCategoryId(res.categories[0].id);
        }
      })
      .catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (role === 'customer') {
        const payload = {
          username,
          password,
          fullName,
          phone,
          email: email || undefined,
          address: address || undefined,
          city,
          locality,
          pincode,
        };
        const res = await fetchApi('/auth/register/customer', {
          method: 'POST',
          body: JSON.stringify(payload),
        });

        if (res.token && typeof window !== 'undefined') {
          localStorage.setItem('lwf_token', res.token);
        }
        if (photoFile) {
          const fd = new FormData();
          fd.append('photo', photoFile);
          await fetchApi('/auth/profile/photo', { method: 'POST', body: fd }).catch(() => {});
        }
        await refreshUser();
        router.push('/customer/dashboard');
      } else {
        const payload = {
          username,
          password,
          fullName,
          phone,
          categoryId: Number(categoryId),
          experienceYears: Number(experienceYears) || 0,
          description,
          city,
          locality,
          pincode,
          pricingType,
          servicePrice: Number(servicePrice),
        };
        const res = await fetchApi('/auth/register/worker', {
          method: 'POST',
          body: JSON.stringify(payload),
        });

        if (res.token && typeof window !== 'undefined') {
          localStorage.setItem('lwf_token', res.token);
        }
        if (photoFile) {
          const fd = new FormData();
          fd.append('photo', photoFile);
          await fetchApi('/auth/profile/photo', { method: 'POST', body: fd }).catch(() => {});
        }
        await refreshUser();
        router.push('/worker/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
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
    <div className="min-h-[85vh] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
          Create your account
        </h2>
        <p className="text-xs sm:text-sm text-apple-gray-500">
          Join Local Worker Finder as a Customer or Skilled Professional
        </p>

        {/* Role toggle */}
        <div className="pt-4 flex items-center justify-center">
          <div className="bg-apple-gray-100 p-1 rounded-2xl flex items-center gap-1 border border-apple-gray-200">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold transition-all ${
                role === 'customer'
                  ? 'bg-white text-apple-gray-900 shadow-apple-sm'
                  : 'text-apple-gray-500 hover:text-apple-gray-900'
              }`}
            >
              <User className="w-4 h-4 text-blue-600" />
              <span>Customer</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('worker')}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold transition-all ${
                role === 'worker'
                  ? 'bg-white text-apple-gray-900 shadow-apple-sm'
                  : 'text-apple-gray-500 hover:text-apple-gray-900'
              }`}
            >
              <Briefcase className="w-4 h-4 text-amber-600" />
              <span>Skilled Professional</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 shadow-apple-md rounded-3xl border border-apple-gray-200 sm:px-10">
          {error && (
            <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Full Name"
                placeholder="e.g. Ramesh Kumar"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="Username"
                placeholder="e.g. ramesh_pro"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Input
                label="Phone Number"
                placeholder="+91 98450 12345"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            {/* Customer Specific Fields */}
            {role === 'customer' && (
              <>
                <Input
                  label="Email (Optional)"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                  label="Home / Flat Address"
                  placeholder="Flat No, Apartment, Street name"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </>
            )}

            {/* Worker Specific Fields */}
            {role === 'worker' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                      Profession / Category
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(Number(e.target.value))}
                      className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                      required
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                      Years of Experience
                    </label>
                    <Input
                      type="number"
                      min="0"
                      max="50"
                      placeholder="e.g. 8"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value ? Number(e.target.value) : '')}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                      Pricing Structure
                    </label>
                    <select
                      value={pricingType}
                      onChange={(e) => setPricingType(e.target.value as any)}
                      className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                    >
                      <option value="starting">Starting Rate (₹)</option>
                      <option value="fixed">Fixed Rate (₹)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                      Service Price (₹ INR)
                    </label>
                    <Input
                      type="number"
                      min="50"
                      placeholder="e.g. 399"
                      value={servicePrice}
                      onChange={(e) => setServicePrice(e.target.value ? Number(e.target.value) : '')}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                    Professional Description & Skills
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe your specialities, past experience, tools used, and guarantee..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900 placeholder:text-apple-gray-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                    required
                  />
                </div>
              </>
            )}

            {/* Location fields */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-apple-gray-700 mb-1">City</label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-apple-gray-700 mb-1">Locality</label>
                <select
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
                  required
                >
                  <option value="">Select Locality</option>
                  {localities.map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-apple-gray-700 mb-1">PIN Code</label>
                <Input
                  placeholder="580021"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Optional Profile Photo */}
            <div className="pt-1">
              <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                Profile Photograph (Optional — JPG, PNG, WebP up to 2 MB)
              </label>
              <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-dashed border-apple-gray-300 bg-apple-gray-50/70 hover:bg-apple-gray-50 cursor-pointer transition-colors text-xs text-apple-gray-600">
                <span className="flex items-center gap-2 truncate">
                  <Camera className="w-4 h-4 text-apple-gray-400 shrink-0" />
                  <span className="truncate">{photoFile ? photoFile.name : 'Choose a profile photo...'}</span>
                </span>
                {photoFile && (
                  <span className="text-[11px] font-medium text-blue-600 shrink-0">Selected</span>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div className="pt-2">
              <Button type="submit" className="w-full" size="md" loading={loading}>
                Register as {role === 'customer' ? 'Customer' : 'Professional'}
              </Button>
            </div>
          </form>

          <div className="text-center text-xs text-apple-gray-500 pt-4 border-t border-apple-gray-100 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700">
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading registration form...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
