'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { useToast } from '@/components/ui/toast';
import { ServiceCategory } from '@/types';
import { CheckCircle2, AlertCircle, Loader2, Camera, ArrowLeft } from 'lucide-react';

export default function WorkerProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();
  const toast = useToast();

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [experienceYears, setExperienceYears] = useState<number | ''>('');
  const [pricingType, setPricingType] = useState<'starting' | 'fixed'>('starting');
  const [servicePrice, setServicePrice] = useState<number | ''>('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('Hubli');
  const [locality, setLocality] = useState('');
  const [pincode, setPincode] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user && user.role !== 'worker') {
      router.push('/login');
      return;
    }

    if (user?.profile) {
      const p = user.profile;
      setFullName(p.full_name || p.fullName || '');
      setPhone(p.phone || '');
      setCategoryId(p.category_id || p.categoryId || '');
      setExperienceYears(p.experience_years ?? p.experienceYears ?? 0);
      setPricingType(p.pricing_type || p.pricingType || 'starting');
      setServicePrice(p.service_price || p.servicePrice || 0);
      setDescription(p.description || '');
      setCity(p.city || 'Hubli');
      setLocality(p.locality || '');
      setPincode(p.pincode || '');
      setProfileImage(p.profile_image || p.profileImage || null);
    }

    fetchApi('/categories')
      .then(res => {
        if (res.success) setCategories(res.categories);
      })
      .catch(err => console.error(err));
  }, [user, authLoading, router]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const res = await fetchApi('/auth/profile/photo', {
        method: 'POST',
        body: fd
      });
      if (res.success) {
        setProfileImage(res.profileImage);
        toast.success('Profile photo updated.');
        await refreshUser();
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload image.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ text: '', type: '' });

    try {
      const res = await fetchApi('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName,
          phone,
          categoryId: Number(categoryId),
          experienceYears: Number(experienceYears),
          pricingType,
          servicePrice: Number(servicePrice),
          description,
          city,
          locality,
          pincode
        })
      });

      if (res.success) {
        setMsg({ text: 'Professional profile updated successfully!', type: 'success' });
        toast.success('Professional profile updated.');
        await refreshUser();
      }
    } catch (err: any) {
      const errMsg = err.message || 'Failed to update profile.';
      setMsg({ text: errMsg, type: 'error' });
      toast.error(errMsg);
    } finally {
      setSaving(false);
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

  if (authLoading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <button
          onClick={() => router.push('/worker/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs text-apple-gray-500 hover:text-apple-gray-900 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
          Professional Profile Settings
        </h1>
        <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
          Keep your rates, service description, and service location updated for Hubli customers.
        </p>
      </div>

      {/* Photo Upload Card */}
      <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 shadow-apple-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={fullName || user?.username || 'W'} src={profileImage} size="lg" />
          <div>
            <h2 className="text-sm font-semibold text-apple-gray-900">Profile Photograph</h2>
            <p className="text-xs text-apple-gray-500 mt-0.5">
              Displayed on search cards and your public profile. JPG, PNG or WebP up to 2 MB.
            </p>
          </div>
        </div>
        <label className="cursor-pointer shrink-0">
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-apple-gray-200 bg-apple-gray-50 hover:bg-apple-gray-100 text-xs font-semibold text-apple-gray-800 transition-colors">
            {uploadingPhoto ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
            {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handlePhotoUpload}
            disabled={uploadingPhoto}
          />
        </label>
      </div>

      <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 sm:p-8 shadow-apple-sm">
        {msg.text && (
          <div
            className={`mb-6 p-4 rounded-2xl border text-xs flex items-center gap-2 ${
              msg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {msg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{msg.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              label="Phone Number (Displayed for customer calls)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

            <Input
              label="Years of Experience"
              type="number"
              min="0"
              max="50"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value ? Number(e.target.value) : '')}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1">
                Pricing Structure
              </label>
              <select
                value={pricingType}
                onChange={(e) => setPricingType(e.target.value as any)}
                className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              >
                <option value="starting">Starting Price (₹)</option>
                <option value="fixed">Fixed Price (₹)</option>
              </select>
            </div>

            <Input
              label="Service Price (₹ INR)"
              type="number"
              min="50"
              value={servicePrice}
              onChange={(e) => setServicePrice(e.target.value ? Number(e.target.value) : '')}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-apple-gray-700 mb-1">
              Professional Description & Skills
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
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
            <Input
              label="PIN Code"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              required
            />
          </div>

          <div className="pt-4 border-t border-apple-gray-100 flex justify-end">
            <Button type="submit" size="md" loading={saving}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
