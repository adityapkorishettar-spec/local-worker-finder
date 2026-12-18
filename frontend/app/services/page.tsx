'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchApi } from '@/lib/api';
import { ServiceCategory } from '@/types';
import { Wrench, Zap, Hammer, Paintbrush, Wind, Sparkles, Tv, ArrowRight, Loader2 } from 'lucide-react';

export default function ServicesPage() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApi('/categories')
      .then(res => {
        if (res.success) setCategories(res.categories);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName?.toLowerCase()) {
      case 'wrench': return <Wrench className="w-6 h-6 text-blue-600" />;
      case 'zap': return <Zap className="w-6 h-6 text-amber-500" />;
      case 'hammer': return <Hammer className="w-6 h-6 text-orange-600" />;
      case 'paintbrush': return <Paintbrush className="w-6 h-6 text-purple-600" />;
      case 'wind': return <Wind className="w-6 h-6 text-cyan-600" />;
      case 'sparkles': return <Sparkles className="w-6 h-6 text-emerald-600" />;
      case 'tv': return <Tv className="w-6 h-6 text-indigo-600" />;
      default: return <Wrench className="w-6 h-6 text-blue-600" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-apple-gray-900">Service Categories</h1>
        <p className="text-sm text-apple-gray-500 mt-2">
          Discover verified skilled professionals across home maintenance, repairs, installations, and cleaning services in Hubli.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/workers?category=${cat.slug}`}
              className="bg-white rounded-2xl border border-apple-gray-200 p-6 shadow-apple-sm hover:shadow-apple-md hover:border-blue-300 transition-all duration-200 flex flex-col justify-between group"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-apple-gray-50 border border-apple-gray-200 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  {getCategoryIcon(cat.icon)}
                </div>
                <h3 className="text-lg font-semibold text-apple-gray-900 group-hover:text-blue-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-apple-gray-500 mt-2 leading-relaxed">
                  {cat.description || 'Reliable residential and commercial services across Hubli.'}
                </p>
              </div>

              <div className="pt-6 border-t border-apple-gray-100 flex items-center justify-between text-xs font-medium text-apple-gray-500">
                <span>{cat.totalWorkers || 0} Professionals available</span>
                <span className="text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Explore <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
