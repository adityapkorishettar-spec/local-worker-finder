import React from 'react';

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <div>
        <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Legal</span>
        <h1 className="text-3xl font-bold tracking-tight text-apple-gray-900 mt-1">Privacy Policy</h1>
      </div>

      <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 sm:p-8 shadow-apple-sm space-y-5 text-xs sm:text-sm text-apple-gray-600 leading-relaxed">
        <section className="space-y-1.5">
          <h2 className="font-semibold text-apple-gray-900">1. Information Collected</h2>
          <p>
            We store only the registration and profile details you provide, including your full name, username, phone number, locality, PIN code, optional email, address, and optional profile photograph.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-semibold text-apple-gray-900">2. Password & Session Security</h2>
          <p>
            Passwords are hashed using bcrypt prior to storage and are never returned by API endpoints. Active sessions are authenticated using HTTP-only cookies and signed session tokens.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-semibold text-apple-gray-900">3. Data Sharing</h2>
          <p>
            Customer address and contact numbers for a booking are shared exclusively with the assigned technician and platform administrators to fulfill the requested service.
          </p>
        </section>
      </div>
    </div>
  );
}
