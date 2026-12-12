import { Router } from 'express';
import * as ctrl from '../controllers/adminFieldTeam.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';

const router = Router();

router.use(authenticate, authorize(['Admin']));

router.get('/', ctrl.listRegistrations);
router.get('/pending-count', ctrl.getPendingCount);
router.get('/:id', ctrl.getRegistrationDetail);
router.get('/:id/files/:type', ctrl.getPrivateFile);
router.post('/:id/approve', ctrl.approveRegistration);
router.post('/:id/reject', ctrl.rejectRegistration);

export default router;
