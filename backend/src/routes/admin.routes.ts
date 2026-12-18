import { Router } from 'express';
import {
  getDashboardStats,
  getCustomers,
  getAdminWorkers,
  toggleUserStatus,
  createWorkerByAdmin,
  updateWorkerByAdmin,
  deleteUserByAdmin,
  getAllComplaints,
  updateComplaint,
  getAllPayments,
  updatePaymentStatusByAdmin,
  getAllReviews,
  createCategory,
  toggleCategory
} from '../controllers/admin.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// All admin routes strictly require admin role
router.use(authenticate, requireRole('admin'));

router.get('/stats', getDashboardStats);
router.get('/customers', getCustomers);
router.get('/workers', getAdminWorkers);
router.post('/workers', createWorkerByAdmin);
router.put('/workers/:userId', updateWorkerByAdmin);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.delete('/users/:id', deleteUserByAdmin);
router.get('/complaints', getAllComplaints);
router.patch('/complaints/:id', updateComplaint);
router.get('/payments', getAllPayments);
router.patch('/payments/:id/status', updatePaymentStatusByAdmin);
router.get('/reviews', getAllReviews);
router.post('/categories', createCategory);
router.patch('/categories/:id/toggle', toggleCategory);

export default router;
