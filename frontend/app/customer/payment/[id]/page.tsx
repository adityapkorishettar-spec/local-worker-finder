'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { fetchApi } from '@/lib/api';
import { Booking } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  CreditCard,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  AlertTriangle,
  Loader2,
  Calendar,
  User,
  Wrench,
  Receipt
} from 'lucide-react';

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'simulated_online' | 'offline_cash'>('simulated_online');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [paymentResult, setPaymentResult] = useState<any>(null);

  useEffect(() => {
    if (!bookingId) return;
    setLoading(true);
    fetchApi(`/bookings/${bookingId}`)
      .then((res) => {
        if (res.success && res.booking) {
          setBooking(res.booking);
        } else {
          setError('Booking not found.');
        }
      })
      .catch((err) => setError(err.message || 'Failed to fetch booking details.'))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handleProcessPayment = async () => {
    setSubmitting(true);
    setError('');

    try {
      const res = await fetchApi(`/bookings/${bookingId}/payment`, {
        method: 'POST',
        body: JSON.stringify({
          paymentMethod,
          notes: paymentMethod === 'simulated_online'
            ? 'Demonstration digital payment simulation.'
            : 'Cash settlement upon service completion.'
        })
      });

      if (res.success) {
        setPaymentResult(res.payment);
      }
    } catch (err: any) {
      setError(err.message || 'Payment processing failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-apple-gray-400" />
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <h2 className="text-lg font-semibold text-apple-gray-900">{error}</h2>
        <Button variant="outline" size="sm" onClick={() => router.push('/customer/bookings')}>
          Back to Bookings
        </Button>
      </div>
    );
  }

  // Show confirmation screen once paid OR immediately after offline cash record creation
  const showConfirmation = booking?.paymentStatus === 'paid' || Boolean(paymentResult);
  const confirmedMethod = paymentResult?.paymentMethod || booking?.paymentMethod;
  const isCashPending = confirmedMethod === 'offline_cash' && (paymentResult?.paymentStatus === 'pending' || booking?.paymentStatus === 'pending');

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <button
        onClick={() => router.push('/customer/bookings')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-apple-gray-500 hover:text-apple-gray-900 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Bookings
      </button>

      {/* Confirmation View if paid or offline cash recorded */}
      {showConfirmation ? (
        <div className="bg-white rounded-3xl border border-apple-gray-200 p-8 shadow-apple-md text-center space-y-6">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto border ${
            isCashPending
              ? 'bg-amber-50 text-amber-600 border-amber-200'
              : 'bg-emerald-50 text-emerald-600 border-emerald-200'
          }`}>
            {isCashPending ? <Banknote className="w-9 h-9" /> : <CheckCircle2 className="w-10 h-10" />}
          </div>

          <div className="space-y-1">
            <span className={`text-xs font-semibold uppercase tracking-wider ${
              isCashPending ? 'text-amber-700' : 'text-emerald-700'
            }`}>
              {isCashPending ? 'Offline Cash Recorded' : 'Settlement Confirmed'}
            </span>
            <h1 className="text-2xl font-bold text-apple-gray-900">
              {isCashPending ? 'Offline Cash Payment Selected' : 'Payment Demonstration Successful'}
            </h1>
            <p className="text-xs text-apple-gray-500 max-w-sm mx-auto">
              {isCashPending
                ? 'Your offline cash option is recorded as pending. The technician or admin will mark it Paid after cash collection.'
                : 'Transaction reference generated and booking payment record updated in database.'}
            </p>
          </div>

          {/* Receipt Card */}
          <div className="bg-apple-gray-50 rounded-2xl border border-apple-gray-200 p-5 text-left text-xs space-y-3">
            <div className="flex items-center justify-between border-b border-apple-gray-200 pb-2">
              <span className="text-apple-gray-500">Transaction Ref</span>
              <span className="font-mono font-bold text-apple-gray-900">
                {paymentResult?.transactionReference || booking?.transactionReference || 'TXN-DEMO-RECORD'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-apple-gray-500">Booking Number</span>
              <span className="font-semibold text-apple-gray-900">#{booking?.id}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-apple-gray-500">Service Category</span>
              <span className="font-semibold text-apple-gray-900">{booking?.categoryName}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-apple-gray-500">Professional</span>
              <span className="font-semibold text-apple-gray-900">{booking?.workerName}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-apple-gray-500">Payment Method</span>
              <span className="font-semibold text-apple-gray-900 capitalize">
                {confirmedMethod === 'simulated_online' ? 'Simulated Digital Payment' : 'Offline Cash on Service'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-apple-gray-500">Payment Status</span>
              <span className={`font-semibold capitalize ${isCashPending ? 'text-amber-700' : 'text-emerald-700'}`}>
                {isCashPending ? 'Pending Cash Collection' : 'Paid'}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-apple-gray-200 pt-2 text-sm font-bold text-apple-gray-900">
              <span>Amount Settled</span>
              <span>{formatCurrency(paymentResult?.amount || booking?.serviceAmount)}</span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            <Link href="/customer/bookings">
              <Button size="md">
                Return to My Bookings
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        /* Checkout Form */
        <div className="bg-white rounded-3xl border border-apple-gray-200 p-6 sm:p-8 shadow-apple-md space-y-6">
          <div className="border-b border-apple-gray-100 pb-4">
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
              Simulated Checkout
            </span>
            <h1 className="text-2xl font-bold text-apple-gray-900 mt-1">
              Complete Payment
            </h1>
            <p className="text-xs text-apple-gray-500">
              Settle booking #{booking?.id} for {booking?.categoryName} service.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Academic Demonstration Warning Box */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="block font-semibold">Demonstration Mode Notice</strong>
              <p className="text-[11px] leading-relaxed text-amber-800">
                This is a mock simulated payment for project evaluation. <strong>No real money is charged or transferred.</strong> No credit card, CVV, or banking credentials are requested or stored.
              </p>
            </div>
          </div>

          {/* Booking Summary Box */}
          <div className="p-4 bg-apple-gray-50 rounded-2xl border border-apple-gray-200 space-y-2 text-xs">
            <div className="flex justify-between text-apple-gray-600">
              <span>Service Provider:</span>
              <span className="font-semibold text-apple-gray-900">{booking?.workerName} ({booking?.workerPhone})</span>
            </div>
            <div className="flex justify-between text-apple-gray-600">
              <span>Scheduled Date & Time:</span>
              <span className="font-medium text-apple-gray-900">{formatDate(booking?.requestedDate)} • {booking?.requestedTime}</span>
            </div>
            <div className="flex justify-between text-apple-gray-600">
              <span>Service Details:</span>
              <span className="font-medium text-apple-gray-900 truncate max-w-[200px]">{booking?.serviceDescription}</span>
            </div>
            <div className="flex justify-between text-apple-gray-600 pt-2 border-t border-apple-gray-200 text-sm font-bold">
              <span className="text-apple-gray-900">Total Payable Amount:</span>
              <span className="text-blue-600 text-base">{formatCurrency(booking?.serviceAmount)}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-apple-gray-900 uppercase tracking-wider">
              Select Settlement Method
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('simulated_online')}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  paymentMethod === 'simulated_online'
                    ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/20'
                    : 'border-apple-gray-200 hover:border-apple-gray-300'
                }`}
              >
                <CreditCard className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-xs text-apple-gray-900 block">
                    Simulated Digital Payment
                  </span>
                  <span className="text-[11px] text-apple-gray-500 mt-0.5 block leading-relaxed">
                    Instant mock payment demonstration.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('offline_cash')}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  paymentMethod === 'offline_cash'
                    ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/20'
                    : 'border-apple-gray-200 hover:border-apple-gray-300'
                }`}
              >
                <Banknote className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-xs text-apple-gray-900 block">
                    Offline Cash Settlement
                  </span>
                  <span className="text-[11px] text-apple-gray-500 mt-0.5 block leading-relaxed">
                    Record cash payment upon completion.
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Pay Button */}
          <div className="pt-4 border-t border-apple-gray-100 flex items-center justify-between gap-4">
            <span className="text-xs text-apple-gray-400">
              Secure demonstration checkout
            </span>
            <Button
              size="lg"
              className="gap-2"
              loading={submitting}
              onClick={handleProcessPayment}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Confirm & Pay {formatCurrency(booking?.serviceAmount)}</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
