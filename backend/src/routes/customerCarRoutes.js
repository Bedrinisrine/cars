import { Router } from 'express';
import * as customerCarController from '../controllers/customerCarController.js';

const router = Router();
router.get('/', customerCarController.list);
router.get('/:id', customerCarController.getById);

export default router;
