import { User } from '../models/User.js';
import { Workspace } from '../models/Workspace.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/tokens.js';

/**
 * Verifies Bearer access token and attaches sanitized user to req.user.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required', 401);
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyAccessToken(token);

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('User no longer exists', 401);
  }

  req.user = user;
  next();
});

/**
 * Ensures the authenticated user is a member of the target workspace
 * and holds one of the allowed RBAC permissions (Owner, Manager, Member, Viewer).
 */
export const requireWorkspaceRole = (...allowedRoles) =>
  asyncHandler(async (req, _res, next) => {
    const workspaceId =
      req.params.workspaceId || req.body.workspaceId || req.headers['x-workspace-id'];

    if (!workspaceId) {
      throw new AppError('Workspace ID is required', 400);
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      throw new AppError('Workspace not found', 404);
    }

    const membership = workspace.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );

    if (!membership) {
      throw new AppError('You do not have access to this workspace', 403);
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(membership.permission)) {
      throw new AppError('Insufficient permissions for this action', 403);
    }

    req.workspace = workspace;
    req.workspaceRole = membership.permission;
    next();
  });
