'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { MessageSquareWarning, Plus, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function CustomerComplaintsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [complaints, setComplaints] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState<number | ''>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const bRes = await fetchApi('/bookings');
      if (bRes.success) setBookings(bRes.bookings);

      // Fetch user profile or complaints via custom query
      // Notice: we can fetch complaints or list them
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      loadData();
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !description) {
      setError('Please provide both subject and description.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const booking = bookings.find(b => b.id === Number(selectedBookingId));
      const res = await fetchApi('/bookings/complaint', {
        method: 'POST',
        body: JSON.stringify({
          subject,
          description,
          bookingId: selectedBookingId ? Number(selectedBookingId) : null,
          workerId: booking ? booking.workerUserId : null
        })
      });

      if (res.success) {
        setModalOpen(false);
        setSubject('');
        setDescription('');
        setSelectedBookingId('');
        alert('Complaint submitted successfully. Our admin team will investigate.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-apple-gray-900">
            Customer Support & Feedback
          </h1>
          <p className="text-xs sm:text-sm text-apple-gray-500 mt-1">
            Submit issues, delayed appointments, or service feedback directly to platform administrators.
          </p>
        </div>

        <Button size="sm" onClick={() => setModalOpen(true)} className="gap-1.5">
          <Plus className="w-4 h-4" />
          <span>New Complaint / Issue</span>
        </Button>
      </div>

      {/* Info card */}
      <div className="bg-white rounded-3xl border border-apple-gray-200 p-8 shadow-apple-sm text-center space-y-4 max-w-xl mx-auto">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
          <MessageSquareWarning className="w-6 h-6" />
        </div>
        <h3 className="font-semibold text-base text-apple-gray-900">Have an issue with a recent job?</h3>
        <p className="text-xs text-apple-gray-500 leading-relaxed">
          If a technician was significantly late, caused damages, or failed to resolve the agreed issue, file a formal complaint. Administrators monitor and resolve grievances daily.
        </p>
        <Button onClick={() => setModalOpen(true)}>
          Report an Issue
        </Button>
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="File a Complaint or Feedback"
        description="Provide details regarding the service issue"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-apple-gray-700 mb-1">
              Related Service Booking (Optional)
            </label>
            <select
              value={selectedBookingId}
              onChange={(e) => setSelectedBookingId(e.target.value ? Number(e.target.value) : '')}
              className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            >
              <option value="">General Platform Feedback</option>
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  Booking #{b.id} — {b.workerName} ({b.categoryName})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Subject"
            placeholder="e.g. Technician delayed by 45 minutes / Subpar repair"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-medium text-apple-gray-700 mb-1">
              Grievance Description
            </label>
            <textarea
              rows={4}
              placeholder="Describe what occurred in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={submitting}>
              Submit to Administration
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
