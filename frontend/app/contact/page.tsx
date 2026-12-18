import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone, MessageSquareWarning } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Support & Helpdesk</span>
        <h1 className="text-3xl font-bold tracking-tight text-apple-gray-900">Contact Us</h1>
        <p className="text-sm text-apple-gray-500">
          Questions about bookings, worker listings, or account support in Hubli? Reach our project desk below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-2">
          <MapPin className="w-5 h-5 text-blue-600" />
          <h2 className="font-semibold text-sm text-apple-gray-900">Service Region</h2>
          <p className="text-xs text-apple-gray-500 leading-relaxed">
            Vidyanagar, Hubli<br />Karnataka 580021, India
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-2">
          <Phone className="w-5 h-5 text-emerald-600" />
          <h2 className="font-semibold text-sm text-apple-gray-900">Support Line</h2>
          <p className="text-xs text-apple-gray-500 leading-relaxed">
            +91 836 225 0000<br />Mon – Sat, 9:00 AM – 7:00 PM
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-apple-gray-200 p-6 shadow-apple-sm space-y-2">
          <Mail className="w-5 h-5 text-amber-600" />
          <h2 className="font-semibold text-sm text-apple-gray-900">Email Desk</h2>
          <p className="text-xs text-apple-gray-500 leading-relaxed">
            support@localworkerfinder.in<br />Response within 24 hours
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 sm:p-8 shadow-apple-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-semibold text-sm text-apple-gray-900">Have an issue with an existing booking?</h3>
          <p className="text-xs text-apple-gray-500">
            Signed-in customers can lodge formal complaints tracked directly by platform administrators.
          </p>
        </div>
        <Link href="/customer/complaints">
          <Button variant="outline" size="sm" className="gap-1.5 shrink-0">
            <MessageSquareWarning className="w-4 h-4 text-amber-600" />
            Open Complaints Desk
          </Button>
        </Link>
      </div>
    </div>
  );
}
