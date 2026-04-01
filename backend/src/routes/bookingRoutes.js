import { Router } from 'express';
import * as bookingController from '../controllers/bookingController.js';
import { authenticate, requireCustomer } from '../middleware/auth.js';

const router = Router();
router.post('/', authenticate, requireCustomer, bookingController.create);
router.get('/my', authenticate, bookingController.getMyBookings);

export default router;
