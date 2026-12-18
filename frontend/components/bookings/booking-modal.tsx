'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WorkerCardData } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { fetchApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Calendar, Clock, MapPin, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

interface BookingModalProps {
  worker: WorkerCardData | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (bookingId: number) => void;
}

export function BookingModal({ worker, isOpen, onClose, onSuccess }: BookingModalProps) {
  const { user } = useAuth();
  const [requestedDate, setRequestedDate] = useState('');
  const [requestedTime, setRequestedTime] = useState('10:00 AM - 12:00 PM');
  const [serviceDescription, setServiceDescription] = useState('');
  const [customerAddress, setCustomerAddress] = useState(user?.profile?.address ? `${user.profile.address}, ${user.profile.locality}` : '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDone, setIsDone] = useState(false);

  if (!worker) return null;

  const timeSlots = [
    '08:30 AM - 10:30 AM',
    '10:30 AM - 12:30 PM',
    '01:30 PM - 03:30 PM',
    '03:30 PM - 05:30 PM',
    '05:30 PM - 07:30 PM',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please log in as a customer to submit a booking.');
      return;
    }
    if (user.role !== 'customer') {
      setError('Only customer accounts can submit booking requests.');
      return;
    }
    if (!requestedDate) {
      setError('Please select a requested service date.');
      return;
    }
    if (!serviceDescription || serviceDescription.length < 10) {
      setError('Please provide at least 10 characters describing the required work.');
      return;
    }
    if (!customerAddress || customerAddress.length < 5) {
      setError('Please provide a complete service address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetchApi('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          workerId: worker.id,
          workerUserId: worker.userId,
          requestedDate,
          requestedTime,
          serviceDescription,
          customerAddress,
        }),
      });

      if (res.success) {
        setIsDone(true);
        if (onSuccess) onSuccess(res.bookingId);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit booking.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setIsDone(false);
    setError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleReset}
      title={isDone ? undefined : "Request Service Booking"}
      description={isDone ? undefined : `Schedule service with ${worker.fullName} (${worker.categoryName})`}
      maxWidth="lg"
    >
      {isDone ? (
        <div className="py-6 text-center space-y-4">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-apple-gray-900">Booking Request Submitted</h3>
            <p className="text-sm text-apple-gray-500 mt-1 max-w-sm mx-auto">
              Your request has been forwarded to {worker.fullName}. You can track the confirmation status directly in your dashboard.
            </p>
          </div>
          <div className="pt-4 flex items-center justify-center gap-3">
            <Button variant="secondary" onClick={handleReset}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                handleReset();
                window.location.href = '/customer/bookings';
              }}
            >
              View My Bookings
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Worker summary pill */}
          <div className="p-3 bg-apple-gray-50 rounded-xl border border-apple-gray-200 flex items-center justify-between text-xs">
            <div>
              <span className="font-semibold text-apple-gray-900">{worker.fullName}</span>
              <span className="text-apple-gray-500 block">{worker.categoryName} • {worker.locality}</span>
            </div>
            <div className="text-right">
              <span className="text-apple-gray-400 block text-[10px] uppercase font-medium">Est. Price</span>
              <span className="font-bold text-apple-gray-900 text-sm">{formatCurrency(worker.servicePrice)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-apple-gray-400" />
                Requested Date
              </label>
              <Input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={requestedDate}
                onChange={(e) => setRequestedDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-apple-gray-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-apple-gray-400" />
                Preferred Time Slot
              </label>
              <select
                value={requestedTime}
                onChange={(e) => setRequestedTime(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-apple-gray-200 bg-white px-3 py-2 text-sm text-apple-gray-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-apple-gray-700 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-apple-gray-400" />
              Service Address
            </label>
            <Input
              placeholder="House/Flat No., Street, Landmark, Locality"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-apple-gray-700 mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-apple-gray-400" />
              Problem / Work Description
            </label>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-apple-gray-200 bg-white p-3 text-sm text-apple-gray-900 placeholder:text-apple-gray-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              placeholder="Describe what needs to be fixed or installed..."
              value={serviceDescription}
              onChange={(e) => setServiceDescription(e.target.value)}
              required
            />
          </div>

          <div className="bg-blue-50/60 p-3 rounded-xl border border-blue-100 text-[11px] text-blue-800 leading-relaxed">
            ℹ️ <strong>Demonstration Note:</strong> No payment is taken upfront. The professional will review and accept or reject the booking request. You can simulate online checkout or offline cash after confirmation.
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <Button type="button" variant="ghost" onClick={handleReset}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Confirm Booking Request
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
