import { Router } from 'express';
import * as partnerController from '../controllers/partnerApplicationController.js';

const router = Router();

router.post('/', partnerController.create);

export default router;

