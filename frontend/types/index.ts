export type UserRole = 'customer' | 'worker' | 'admin';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  fullName: string;
  phone: string;
  isActive?: boolean;
  createdAt?: string;
  profile?: any;
}

export interface ServiceCategory {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description?: string;
  totalWorkers?: number;
}

export interface WorkerCardData {
  id: number;
  userId: number;
  fullName: string;
  phone: string;
  experienceYears: number;
  description: string;
  city: string;
  locality: string;
  pincode: string;
  pricingType: 'fixed' | 'starting';
  servicePrice: number;
  profileImage?: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  categoryIcon: string;
  averageRating: number;
  totalReviews: number;
}

export interface Review {
  id: number;
  rating: number;
  reviewText: string;
  createdAt: string;
  customerName: string;
  customerCity?: string;
}

export interface Booking {
  id: number;
  requestedDate: string;
  requestedTime: string;
  serviceDescription: string;
  serviceAmount: number;
  status: 'pending' | 'accepted' | 'rejected' | 'in_progress' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  customerAddress?: string;
  cancellationReason?: string;
  createdAt: string;
  categoryName: string;
  categorySlug?: string;
  categoryIcon?: string;
  workerProfileId?: number;
  workerUserId?: number;
  workerName?: string;
  workerPhone?: string;
  workerLocality?: string;
  workerCity?: string;
  customerUserId?: number;
  customerName?: string;
  customerPhone?: string;
  customerLocality?: string;
  customerCity?: string;
  reviewId?: number;
  reviewRating?: number;
  reviewText?: string;
  paymentId?: number;
  paymentMethod?: string;
  paymentRecordStatus?: 'pending' | 'paid' | 'failed' | 'refunded';
  transactionReference?: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalCustomers: number;
  totalWorkers: number;
  totalUsers: number;
  totalBookings: number;
  pendingBookings: number;
  acceptedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  totalPayments: number;
  onlinePaymentCount: number;
  cashPaymentCount: number;
  totalComplaints: number;
  openComplaints: number;
  resolvedComplaints: number;
  recentBookings: any[];
  recentComplaints: any[];
}
