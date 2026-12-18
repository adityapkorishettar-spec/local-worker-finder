import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { MapPin, Users, ShieldCheck, Compass } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-3">
        <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
          About Platform
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-apple-gray-900">
          Connecting Hubli households with local skilled professionals.
        </h1>
        <p className="text-sm sm:text-base text-apple-gray-600 leading-relaxed">
          Local Worker Finder is a location-based service discovery and booking platform built to make finding plumbers, electricians, carpenters, painters, AC technicians, and home cleaners straightforward and transparent.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-2">
          <MapPin className="w-5 h-5 text-blue-600" />
          <h2 className="font-semibold text-sm text-apple-gray-900">Locality First</h2>
          <p className="text-xs text-apple-gray-500 leading-relaxed">
            Search across neighborhood clusters including Vidyanagar, Gokul Road, Keshwapur, and Shirur Park.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-2">
          <Users className="w-5 h-5 text-emerald-600" />
          <h2 className="font-semibold text-sm text-apple-gray-900">Direct Connection</h2>
          <p className="text-xs text-apple-gray-500 leading-relaxed">
            Call tradespeople directly or submit structured booking requests with your preferred date and time.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-2">
          <ShieldCheck className="w-5 h-5 text-amber-600" />
          <h2 className="font-semibold text-sm text-apple-gray-900">Honest Feedback</h2>
          <p className="text-xs text-apple-gray-500 leading-relaxed">
            Reviews can only be submitted after completed bookings, keeping ratings grounded in real service delivery.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-apple-gray-200 p-8 shadow-apple-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-base text-apple-gray-900">Ready to find a professional?</h3>
          <p className="text-xs text-apple-gray-500 mt-1">
            Browse available tradespeople in Hubli with upfront pricing and experience details.
          </p>
        </div>
        <Link href="/workers">
          <Button size="md" className="gap-2">
            <Compass className="w-4 h-4" />
            Find Workers
          </Button>
        </Link>
      </div>
    </div>
  );
}
