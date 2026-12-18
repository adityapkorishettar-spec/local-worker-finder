import React from 'react';
import Link from 'next/link';
import { WorkerCardData } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Star, MapPin, Briefcase, Phone, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';

interface WorkerCardProps {
  worker: WorkerCardData;
  onBook?: (worker: WorkerCardData) => void;
}

export function WorkerCard({ worker, onBook }: WorkerCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-apple-gray-200 p-5 shadow-apple-sm hover:shadow-apple-md transition-all duration-200 flex flex-col justify-between group">
      <div>
        {/* Header with Avatar and Category badge */}
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-3">
            <Avatar
              name={worker.fullName}
              src={worker.profileImage}
              size="md"
              className="group-hover:scale-105 transition-transform"
            />
            <div>
              <h3 className="font-semibold text-base text-apple-gray-900 group-hover:text-blue-600 transition-colors flex items-center gap-1">
                {worker.fullName}
              </h3>
              <p className="text-xs text-apple-gray-500 font-medium flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-apple-gray-400" />
                {worker.categoryName} • {worker.experienceYears} yrs exp
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-lg text-xs font-semibold text-amber-800">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            <span>{Number(worker.averageRating) > 0 ? Number(worker.averageRating).toFixed(1) : 'New'}</span>
            {Number(worker.totalReviews) > 0 && (
              <span className="text-[10px] text-amber-600 font-normal">({worker.totalReviews})</span>
            )}
          </div>
        </div>

        {/* Location & Short Description */}
        <div className="mb-4 space-y-1.5">
          <p className="text-xs text-apple-gray-600 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-apple-gray-400 shrink-0" />
            <span>{worker.locality}, {worker.city}</span>
          </p>
          <p className="text-xs text-apple-gray-500 line-clamp-2 leading-relaxed">
            {worker.description}
          </p>
        </div>
      </div>

      {/* Footer with Pricing and Action */}
      <div className="pt-3 border-t border-apple-gray-100 flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] text-apple-gray-400 block uppercase font-medium">
            {worker.pricingType === 'starting' ? 'Starts at' : 'Fixed Price'}
          </span>
          <span className="text-base font-bold text-apple-gray-900">
            {formatCurrency(worker.servicePrice)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`tel:${worker.phone}`}
            className="p-2 rounded-xl text-apple-gray-500 hover:text-apple-gray-900 hover:bg-apple-gray-100 transition-colors border border-apple-gray-200"
            title={`Call ${worker.fullName} (${worker.phone})`}
          >
            <Phone className="w-4 h-4" />
          </a>
          
          <Link href={`/workers/${worker.id}`}>
            <Button variant="secondary" size="sm" className="gap-1">
              <span>View</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </Link>

          {onBook && (
            <Button size="sm" onClick={() => onBook(worker)}>
              Book
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
