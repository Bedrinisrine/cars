import { Router } from 'express';
import * as agencyController from '../controllers/agencyController.js';
import { authenticate, requireAgencyAdmin, requireAgencyIsolation } from '../middleware/auth.js';
import { uploadCarImages } from '../middleware/upload.js';

const router = Router();
router.use(authenticate, requireAgencyAdmin, requireAgencyIsolation);

router.get('/me', agencyController.getMe);
router.patch('/me', agencyController.updateMe);
router.get('/cars', agencyController.listCars);
router.get('/cars/:id', agencyController.getCar);
router.post('/cars', uploadCarImages, agencyController.createCar);
router.put('/cars/:id', uploadCarImages, agencyController.updateCar);
router.delete('/cars/:id', agencyController.deleteCar);
router.get('/bookings', agencyController.listBookings);

export default router;
