'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { ServiceCategory } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Plus, ArrowLeft, Loader2, Layers, Wrench, CheckCircle2 } from 'lucide-react';

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Category Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [icon, setIcon] = useState('Wrench');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCategories = async () => {
    try {
      const res = await fetchApi('/categories');
      if (res.success) setCategories(res.categories);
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
      loadCategories();
    }
  }, [user, authLoading, router]);

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetchApi('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name, slug, icon, description })
      });
      if (res.success) {
        setIsModalOpen(false);
        setName('');
        setSlug('');
        setDescription('');
        await loadCategories();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to create category');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      const res = await fetchApi(`/admin/categories/${id}/toggle`, { method: 'PATCH' });
      if (res.success) {
        await loadCategories();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update category');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="inline-flex items-center gap-1.5 text-xs text-apple-gray-500 hover:text-apple-gray-900 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
            Service Category Directory
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
            Manage public trade categories, add new technical specializations, and view worker distribution.
          </p>
        </div>

        <Button size="sm" onClick={() => setIsModalOpen(true)} className="gap-1.5">
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </Button>
      </div>

      {loading ? (
        <div className="py-24 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-3xl border border-apple-gray-200 p-6 shadow-apple-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <Layers className="w-5 h-5" />
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
                <h3 className="font-bold text-base text-apple-gray-900">{cat.name}</h3>
                <p className="text-xs text-apple-gray-500 line-clamp-2">{cat.description}</p>
              </div>

              <div className="pt-3 border-t border-apple-gray-100 flex items-center justify-between text-xs">
                <span className="font-medium text-apple-gray-700">
                  {cat.totalWorkers || 0} Registered Workers
                </span>
                <span className="text-apple-gray-400 text-[11px] font-mono">/{cat.slug}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Service Category"
        description="Expand platform service offerings"
      >
        <form onSubmit={handleAddCategory} className="space-y-4">
          <Input
            label="Category Name"
            placeholder="e.g. Pest Control / Gardening"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            required
          />

          <Input
            label="URL Slug"
            placeholder="e.g. pest-control"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-medium text-apple-gray-700 mb-1">Lucide Icon Name</label>
            <select
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            >
              <option value="Wrench">Wrench (Plumbing)</option>
              <option value="Zap">Zap (Electrical)</option>
              <option value="Hammer">Hammer (Carpentry)</option>
              <option value="Paintbrush">Paintbrush (Painting)</option>
              <option value="Wind">Wind (AC / Ventilation)</option>
              <option value="Sparkles">Sparkles (Cleaning)</option>
              <option value="Tv">Tv (Appliance)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-apple-gray-700 mb-1">Category Description</label>
            <textarea
              rows={3}
              placeholder="Describe common jobs included in this category..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              Create Category
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
