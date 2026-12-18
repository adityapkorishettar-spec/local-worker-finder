import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  processPayment,
  updateBookingPaymentStatus,
  submitReview,
  getMyReviews,
  submitComplaint
} from '../controllers/booking.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/', createBooking);
router.get('/', getMyBookings);
router.get('/reviews/my', getMyReviews);
router.post('/complaint', submitComplaint);
router.get('/:id', getBookingById);
router.patch('/:id/status', updateBookingStatus);
router.post('/:id/payment', processPayment);
router.patch('/:id/payment-status', updateBookingPaymentStatus);
router.post('/:id/review', submitReview);

export default router;
