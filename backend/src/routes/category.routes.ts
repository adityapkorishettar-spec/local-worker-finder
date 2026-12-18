import { Router } from 'express';
import { getCategories } from '../controllers/worker.controller.js';

const router = Router();

router.get('/', getCategories);

export default router;
