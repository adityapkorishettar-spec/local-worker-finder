import { z } from 'zod';

export const customerRegisterSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').max(30).regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Full name is required').max(100),
  phone: z.string().min(10, 'Valid phone number is required').max(20),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  address: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  locality: z.string().min(2, 'Locality is required'),
  pincode: z.string().min(4, 'PIN code is required')
});

export const workerRegisterSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').max(30).regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Full name is required').max(100),
  phone: z.string().min(10, 'Valid phone number is required').max(20),
  categoryId: z.number().int().positive('Service category is required'),
  experienceYears: z.number().int().min(0, 'Experience cannot be negative'),
  description: z.string().min(10, 'Professional description must be at least 10 characters'),
  city: z.string().min(2, 'City is required'),
  locality: z.string().min(2, 'Locality is required'),
  pincode: z.string().min(4, 'PIN code is required'),
  pricingType: z.enum(['fixed', 'starting']),
  servicePrice: z.number().positive('Service price must be greater than zero')
});

export const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required')
});

export const updateCustomerProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().optional(),
  city: z.string().min(2).optional(),
  locality: z.string().min(2).optional(),
  pincode: z.string().min(4).optional()
});

export const updateWorkerProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  categoryId: z.number().int().positive().optional(),
  experienceYears: z.number().int().min(0).optional(),
  description: z.string().min(10).optional(),
  city: z.string().min(2).optional(),
  locality: z.string().min(2).optional(),
  pincode: z.string().min(4).optional(),
  pricingType: z.enum(['fixed', 'starting']).optional(),
  servicePrice: z.number().positive().optional()
});
