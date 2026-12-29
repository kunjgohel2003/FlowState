import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from '../controllers/project.controller.js';
import { protect, requireWorkspaceRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createProjectSchema, updateProjectSchema } from '../validators/pm.validator.js';

const router = Router({ mergeParams: true });

router.use(protect);

router.get('/', requireWorkspaceRole(), listProjects);
router.post(
  '/',
  requireWorkspaceRole('Owner', 'Manager', 'Member'),
  validate(createProjectSchema),
  createProject
);
router.get('/:projectId', requireWorkspaceRole(), getProject);
router.patch(
  '/:projectId',
  requireWorkspaceRole('Owner', 'Manager'),
  validate(updateProjectSchema),
  updateProject
);
router.delete('/:projectId', requireWorkspaceRole('Owner', 'Manager'), deleteProject);

export default router;
