import { Router } from 'express';
import {
  registerCustomer,
  registerWorker,
  login,
  logout,
  getMe,
  updateProfile,
  uploadProfilePhoto
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { uploadProfileImage } from '../middleware/upload.js';

const router = Router();

router.post('/register/customer', registerCustomer);
router.post('/register/worker', registerWorker);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);
router.post('/profile/photo', authenticate, uploadProfileImage.single('photo'), uploadProfilePhoto);

export default router;
