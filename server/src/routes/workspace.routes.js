import { Router } from 'express';
import {
  createWorkspace,
  inviteMember,
  listMembers,
  listWorkspaces,
  removeMember,
  updateMemberRole,
  updateWorkspaceSettings,
} from '../controllers/workspace.controller.js';
import { protect, requireWorkspaceRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  createWorkspaceSchema,
  inviteMemberSchema,
  updateMemberRoleSchema,
  updateWorkspaceSettingsSchema,
} from '../validators/pm.validator.js';

const router = Router();

router.use(protect);

router.get('/', listWorkspaces);
router.post('/', validate(createWorkspaceSchema), createWorkspace);
router.patch(
  '/:workspaceId/settings',
  requireWorkspaceRole('Owner'),
  validate(updateWorkspaceSettingsSchema),
  updateWorkspaceSettings
);

router.get('/:workspaceId/members', requireWorkspaceRole(), listMembers);
router.post(
  '/:workspaceId/members',
  requireWorkspaceRole('Owner', 'Manager'),
  validate(inviteMemberSchema),
  inviteMember
);
router.patch(
  '/:workspaceId/members/:userId',
  requireWorkspaceRole('Owner', 'Manager'),
  validate(updateMemberRoleSchema),
  updateMemberRole
);
router.delete(
  '/:workspaceId/members/:userId',
  requireWorkspaceRole('Owner', 'Manager'),
  removeMember
);

export default router;
