import { Router } from 'express';
import {
  clearReadNotifications,
  listNotifications,
  markAllRead,
  markOneRead,
} from '../controllers/notification.controller.js';
import { protect, requireWorkspaceRole } from '../middlewares/auth.js';

const router = Router({ mergeParams: true });

router.use(protect);

router.get('/', requireWorkspaceRole(), listNotifications);
router.patch('/read-all', requireWorkspaceRole(), markAllRead);
router.delete('/read', requireWorkspaceRole(), clearReadNotifications);
router.patch('/:notificationId/read', requireWorkspaceRole(), markOneRead);

export default router;
