import { Router } from 'express';
import * as carController from '../controllers/carController.js';
import { authenticate } from '../middleware/auth.js';
import { uploadCarImages } from '../middleware/upload.js';

const router = Router();
router.get('/', carController.list);
router.get('/:id', carController.getById);
router.get('/:id/availability', carController.checkAvailability);
router.post('/', authenticate, uploadCarImages, carController.create);
router.put('/:id', authenticate, uploadCarImages, carController.update);
router.delete('/:id', authenticate, carController.remove);
export default router;
