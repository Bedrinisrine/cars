import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { authenticate, requireSuperAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, requireSuperAdmin);

router.post('/agencies', adminController.createAgency);
router.get('/agencies', adminController.listAgencies);
router.get('/agencies/:id', adminController.getAgency);
router.patch('/agencies/:id', adminController.updateAgency);
router.delete('/agencies/:id', adminController.deleteAgency);
router.get('/users', adminController.listUsers);
router.delete('/users/:id', adminController.deleteUser);
router.get('/stats', adminController.stats);
router.get('/partner-applications', adminController.listPartnerApplications);

export default router;
