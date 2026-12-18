import { z } from 'zod';

export const createBookingSchema = z.object({
  workerId: z.number().int().positive('Worker ID is required'),
  workerUserId: z.number().int().positive().optional(),
  requestedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD'),
  requestedTime: z.string().min(1, 'Requested time is required'),
  serviceDescription: z.string().min(10, 'Please describe the work required (at least 10 characters)'),
  customerAddress: z.string().min(5, 'Service address is required')
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['accepted', 'rejected', 'in_progress', 'completed', 'cancelled']),
  cancellationReason: z.string().optional()
});

export const createPaymentSchema = z.object({
  paymentMethod: z.enum(['simulated_online', 'offline_cash']),
  notes: z.string().optional()
});

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5, 'Rating must be between 1 and 5'),
  reviewText: z.string().min(5, 'Review description must be at least 5 characters')
});

export const createComplaintSchema = z.object({
  workerId: z.number().int().positive().optional().nullable(),
  bookingId: z.number().int().positive().optional().nullable(),
  subject: z.string().min(3, 'Subject must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters')
});

export const updateComplaintStatusSchema = z.object({
  status: z.enum(['open', 'under_review', 'resolved', 'rejected']),
  adminNotes: z.string().optional()
});
