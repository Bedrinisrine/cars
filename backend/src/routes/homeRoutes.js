import { Router } from 'express';
import * as homeController from '../controllers/homeController.js';

const router = Router();
router.get('/', homeController.getHomeData);

export default router;
