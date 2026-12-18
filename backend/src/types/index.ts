import { Request } from 'express';

export type UserRole = 'customer' | 'worker' | 'admin';

export interface AuthUser {
  id: number;
  username: string;
  role: UserRole;
  fullName?: string;
  phone?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export interface CustomerProfile {
  id: number;
  userId: number;
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
  city: string;
  locality: string;
  pincode: string;
  profileImage?: string;
}

export interface WorkerProfile {
  id: number;
  userId: number;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  fullName: string;
  phone: string;
  experienceYears: number;
  description?: string;
  city: string;
  locality: string;
  pincode: string;
  pricingType: 'fixed' | 'starting';
  servicePrice: number;
  profileImage?: string;
  averageRating?: number;
  totalReviews?: number;
}
