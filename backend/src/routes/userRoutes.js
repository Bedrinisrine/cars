import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.get('/me', authenticate, userController.me);

export default router;
