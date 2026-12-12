import { Router } from 'express';
import * as notifController from '../controllers/notification.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.get('/', notifController.getAll);
router.get('/unread-count', notifController.getUnreadCount);
router.patch('/read-all', notifController.markAllRead);
router.patch('/:id/read', notifController.markRead);
router.delete('/:id', notifController.deleteOne);
export default router;
