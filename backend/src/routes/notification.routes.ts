import { Router } from 'express';
import { getMyNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '../controllers/booking.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', getMyNotifications);
router.patch('/read-all', markAllNotificationsAsRead);
router.patch('/:id/read', markNotificationAsRead);

export default router;
