import { Router } from 'express';
import { createTimeLog, deleteTimeLog, listTimeLogs } from '../controllers/timelog.controller.js';
import { protect, requireWorkspaceRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createTimeLogSchema } from '../validators/pm.validator.js';

const router = Router({ mergeParams: true });

router.use(protect);

router.get('/', requireWorkspaceRole(), listTimeLogs);
router.post(
  '/',
  requireWorkspaceRole('Owner', 'Manager', 'Member'),
  validate(createTimeLogSchema),
  createTimeLog
);
router.delete('/:logId', requireWorkspaceRole('Owner', 'Manager', 'Member'), deleteTimeLog);

export default router;
