import { Router } from 'express';
import {
  addComment,
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from '../controllers/task.controller.js';
import { protect, requireWorkspaceRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  addCommentSchema,
  createTaskSchema,
  updateTaskSchema,
} from '../validators/pm.validator.js';

const router = Router({ mergeParams: true });

router.use(protect);

router.get('/', requireWorkspaceRole(), listTasks);
router.post(
  '/',
  requireWorkspaceRole('Owner', 'Manager', 'Member'),
  validate(createTaskSchema),
  createTask
);
router.get('/:taskId', requireWorkspaceRole(), getTask);
router.patch(
  '/:taskId',
  requireWorkspaceRole('Owner', 'Manager', 'Member'),
  validate(updateTaskSchema),
  updateTask
);
router.delete('/:taskId', requireWorkspaceRole('Owner', 'Manager', 'Member'), deleteTask);
router.post(
  '/:taskId/comments',
  requireWorkspaceRole('Owner', 'Manager', 'Member', 'Viewer'),
  validate(addCommentSchema),
  addComment
);

export default router;
