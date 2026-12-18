'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { ServiceCategory } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';
import { Search, ArrowLeft, Loader2, Star, UserX, UserCheck, Plus, Pencil, Trash2 } from 'lucide-react';

const HUBLI_LOCALITIES = [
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

export default function AdminWorkersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();

  const [workers, setWorkers] = useState<any[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Add/Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [experienceYears, setExperienceYears] = useState<number>(3);
  const [pricingType, setPricingType] = useState<'starting' | 'fixed'>('starting');
  const [servicePrice, setServicePrice] = useState<number>(399);
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('Hubli');
  const [locality, setLocality] = useState('Vidyanagar');
  const [pincode, setPincode] = useState('580021');

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadWorkers = useCallback(async () => {
    try {
      const [wRes, cRes] = await Promise.all([
        fetchApi(`/admin/workers${search ? `?search=${encodeURIComponent(search)}` : ''}`),
        fetchApi('/categories')
      ]);
      if (wRes.success) setWorkers(wRes.workers);
      if (cRes.success) {
        setCategories(cRes.categories);
        if (!categoryId && cRes.categories.length > 0) {
          setCategoryId(cRes.categories[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, categoryId]);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
      return;
    }
    if (user?.role === 'admin') {
      loadWorkers();
    }
  }, [user, authLoading, router, loadWorkers]);

  const openAddModal = () => {
    setEditingWorker(null);
    setUsername('');
    setPassword('');
    setFullName('');
    setPhone('');
    setCategoryId(categories[0]?.id || 1);
    setExperienceYears(3);
    setPricingType('starting');
    setServicePrice(399);
    setDescription('');
    setCity('Hubli');
    setLocality('Vidyanagar');
    setPincode('580021');
    setModalOpen(true);
  };

  const openEditModal = (w: any) => {
    setEditingWorker(w);
    setFullName(w.fullName || '');
    setPhone(w.phone || '');
    setCategoryId(w.categoryId || categories[0]?.id || 1);
    setExperienceYears(Number(w.experienceYears) || 0);
    setPricingType(w.pricingType || 'starting');
    setServicePrice(Number(w.servicePrice) || 300);
    setDescription(w.description || '');
    setCity(w.city || 'Hubli');
    setLocality(w.locality || 'Vidyanagar');
    setPincode(w.pincode || '580021');
    setModalOpen(true);
  };

  const handleSaveWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingWorker) {
        const res = await fetchApi(`/admin/workers/${editingWorker.userId}`, {
          method: 'PUT',
          body: JSON.stringify({
            fullName,
            phone,
            categoryId: Number(categoryId),
            experienceYears: Number(experienceYears),
            description,
            city,
            locality,
            pincode,
            pricingType,
            servicePrice: Number(servicePrice)
          })
        });
        if (res.success) {
          toast.success(`Updated ${fullName}'s profile.`);
          setModalOpen(false);
          await loadWorkers();
        }
      } else {
        const res = await fetchApi('/admin/workers', {
          method: 'POST',
          body: JSON.stringify({
            username,
            password,
            fullName,
            phone,
            categoryId: Number(categoryId),
            experienceYears: Number(experienceYears),
            description,
            city,
            locality,
            pincode,
            pricingType,
            servicePrice: Number(servicePrice)
          })
        });
        if (res.success) {
          toast.success(`Added worker ${fullName} (@${username}).`);
          setModalOpen(false);
          await loadWorkers();
        }
      }
    } catch (err: any) {
      toast.error(err.message || 'Could not save worker details.');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (userId: number) => {
    try {
      const res = await fetchApi(`/admin/users/${userId}/toggle-status`, { method: 'PATCH' });
      if (res.success) {
        setWorkers(prev => prev.map(w => w.userId === userId ? { ...w, isActive: res.isActive } : w));
        toast.success(res.message);
      }
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
    }
  };

  const handleDeleteWorker = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetchApi(`/admin/users/${deleteTarget.userId}`, { method: 'DELETE' });
      if (res.success) {
        toast.success(`Removed account @${deleteTarget.username}.`);
        setDeleteTarget(null);
        await loadWorkers();
      }
    } catch (err: any) {
      toast.error(err.message || 'Delete failed.');
    } finally {
      setDeleting(false);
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
            Worker Profiles & Moderation
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
            Add new workers, edit service profiles, suspend accounts, or remove inactive professionals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadWorkers();
            }}
            className="relative w-full sm:w-64"
          >
            <Search className="w-4 h-4 text-apple-gray-400 absolute left-3 top-3" />
            <Input
              placeholder="Search worker, locality..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 text-xs"
            />
          </form>

          <Button size="sm" onClick={openAddModal} className="gap-1.5 shrink-0">
            <Plus className="w-4 h-4" />
            Add Worker
          </Button>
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
                  <th className="px-6 py-3.5">Professional</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Locality</th>
                  <th className="px-6 py-3.5">Rate</th>
                  <th className="px-6 py-3.5">Rating & Reviews</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-apple-gray-100">
                {workers.map((w) => (
                  <tr key={w.userId} className="hover:bg-apple-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-apple-gray-900">{w.fullName}</div>
                      <div className="text-[11px] text-apple-gray-400 font-mono">@{w.username} • {w.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 font-medium text-[11px] border border-blue-200">
                        {w.categoryName}
                      </span>
                      <div className="text-[10px] text-apple-gray-400 mt-0.5">{w.experienceYears} yrs experience</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-apple-gray-900">{w.locality}</div>
                      <div className="text-[11px] text-apple-gray-400">{w.city}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-apple-gray-900">{formatCurrency(w.servicePrice)}</span>
                      <span className="block text-[10px] text-apple-gray-400 capitalize">{w.pricingType}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 font-semibold text-amber-700">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>{Number(w.averageRating).toFixed(1)}</span>
                        <span className="text-apple-gray-400 text-[10px]">({w.totalReviews})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={w.isActive ? 'success' : 'error'}>
                        {w.isActive ? 'Active' : 'Suspended'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(w)}
                          className="text-xs text-apple-gray-700"
                          title="Edit worker"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant={w.isActive ? 'ghost' : 'outline'}
                          size="sm"
                          onClick={() => toggleStatus(w.userId)}
                          className={`text-xs gap-1 ${w.isActive ? 'text-amber-700 hover:bg-amber-50' : 'text-emerald-700'}`}
                        >
                          {w.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                          {w.isActive ? 'Suspend' : 'Reinstate'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTarget(w)}
                          className="text-xs text-rose-600 hover:bg-rose-50"
                          title="Delete worker"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Worker Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingWorker ? `Edit Worker: ${editingWorker.fullName}` : 'Add New Worker'}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveWorker} className="space-y-3.5">
          {!editingWorker && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Username"
                placeholder="e.g. vikram_electric"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <Input
                label="Initial Password"
                type="password"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              label="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900"
                required
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <Input
              label="Experience (Years)"
              type="number"
              min="0"
              value={experienceYears}
              onChange={(e) => setExperienceYears(Number(e.target.value))}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1">Pricing Type</label>
              <select
                value={pricingType}
                onChange={(e) => setPricingType(e.target.value as any)}
                className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900"
              >
                <option value="starting">Starting Price (₹)</option>
                <option value="fixed">Fixed Price (₹)</option>
              </select>
            </div>
            <Input
              label="Service Price (₹)"
              type="number"
              min="50"
              value={servicePrice}
              onChange={(e) => setServicePrice(Number(e.target.value))}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-apple-gray-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} required />
            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1">Locality</label>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900"
                required
              >
                {HUBLI_LOCALITIES.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <Input label="PIN Code" value={pincode} onChange={(e) => setPincode(e.target.value)} required />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-apple-gray-100">
            <Button type="button" variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              {editingWorker ? 'Save Changes' : 'Create Worker'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteWorker}
        title="Remove Worker Account"
        description={`Are you sure you want to permanently remove ${deleteTarget?.fullName} (@${deleteTarget?.username})? All associated bookings and reviews for this account will also be removed.`}
        confirmLabel="Remove Account"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
