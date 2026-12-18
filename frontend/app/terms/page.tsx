import React from 'react';

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <div>
        <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Legal</span>
        <h1 className="text-3xl font-bold tracking-tight text-apple-gray-900 mt-1">Terms of Service</h1>
      </div>

      <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 sm:p-8 shadow-apple-sm space-y-5 text-xs sm:text-sm text-apple-gray-600 leading-relaxed">
        <section className="space-y-1.5">
          <h2 className="font-semibold text-apple-gray-900">1. Platform Role</h2>
          <p>
            Local Worker Finder serves as a discovery and appointment request directory connecting households with independent skilled service professionals in Hubli and surrounding localities.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-semibold text-apple-gray-900">2. Bookings & Acceptance</h2>
          <p>
            Submitting a booking request communicates your requested date, time, and work summary to the selected technician. Appointments are confirmed only after the worker explicitly accepts the request.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-semibold text-apple-gray-900">3. Simulated Payments</h2>
          <p>
            Online payments on this platform operate in demonstration mode only. No real money is transferred, and no credit card numbers, CVVs, or banking PINs are collected.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-semibold text-apple-gray-900">4. Reviews & Conduct</h2>
          <p>
            Reviews may only be submitted for completed bookings. Accounts engaging in abusive behavior or fraudulent bookings may be suspended by platform administrators.
          </p>
        </section>
      </div>
    </div>
  );
}
