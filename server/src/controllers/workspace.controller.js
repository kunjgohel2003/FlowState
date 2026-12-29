import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import { Workspace } from '../models/Workspace.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function makeSlug(name) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'workspace';
  return `${base}-${Math.random().toString(36).slice(2, 7)}`;
}

export const listWorkspaces = asyncHandler(async (req, res) => {
  const workspaces = await Workspace.find({ 'members.user': req.user._id }).select(
    'name slug plan owner members rolePermissions createdAt'
  );
  res.status(200).json({ success: true, data: workspaces });
});

export const updateWorkspaceSettings = asyncHandler(async (req, res) => {
  const { name, plan, rolePermissions } = req.body;
  if (name !== undefined) req.workspace.name = name;
  if (plan !== undefined) req.workspace.plan = plan;
  if (rolePermissions !== undefined) req.workspace.rolePermissions = rolePermissions;

  await req.workspace.save();
  res.status(200).json({ success: true, data: req.workspace });
});

export const createWorkspace = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const workspace = await Workspace.create({
    name,
    slug: makeSlug(name),
    owner: req.user._id,
    members: [{ user: req.user._id, permission: 'Owner' }],
  });
  res.status(201).json({ success: true, data: workspace });
});

export const listMembers = asyncHandler(async (req, res) => {
  const workspace = await Workspace.findById(req.workspace._id).populate(
    'members.user',
    'name email roleTitle avatarColor availability capacity'
  );

  // Aggregate open task counts per assignee for workload meter
  const taskCounts = await Task.aggregate([
    { $match: { workspace: req.workspace._id, status: { $ne: 'Done' }, assignee: { $ne: null } } },
    { $group: { _id: '$assignee', assigned: { $sum: 1 } } },
  ]);
  const countMap = new Map(taskCounts.map((t) => [t._id.toString(), t.assigned]));

  const members = workspace.members
    .filter((m) => m.user)
    .map((m) => ({
      id: m.user._id,
      name: m.user.name,
      email: m.user.email,
      roleTitle: m.user.roleTitle,
      avatarColor: m.user.avatarColor,
      availability: m.user.availability,
      capacity: m.user.capacity,
      assigned: countMap.get(m.user._id.toString()) || 0,
      permission: m.permission,
      joinedAt: m.joinedAt,
    }));

  res.status(200).json({ success: true, data: members });
});

export const inviteMember = asyncHandler(async (req, res) => {
  const { email, permission } = req.body;
  const userToInvite = await User.findOne({ email });
  if (!userToInvite) {
    throw new AppError('No registered user found with that email', 404);
  }

  const alreadyMember = req.workspace.members.some(
    (m) => m.user.toString() === userToInvite._id.toString()
  );
  if (alreadyMember) {
    throw new AppError('User is already a member of this workspace', 409);
  }

  req.workspace.members.push({ user: userToInvite._id, permission });
  await req.workspace.save();

  res.status(201).json({
    success: true,
    data: {
      id: userToInvite._id,
      name: userToInvite.name,
      email: userToInvite.email,
      roleTitle: userToInvite.roleTitle,
      avatarColor: userToInvite.avatarColor,
      availability: userToInvite.availability,
      capacity: userToInvite.capacity,
      assigned: 0,
      permission,
    },
  });
});

export const updateMemberRole = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { permission } = req.body;

  const member = req.workspace.members.find((m) => m.user.toString() === userId);
  if (!member) {
    throw new AppError('Member not found in workspace', 404);
  }

  if (req.workspace.owner.toString() === userId && permission !== 'Owner') {
    throw new AppError('Workspace owner role cannot be downgraded', 400);
  }

  member.permission = permission;
  await req.workspace.save();

  res.status(200).json({ success: true, data: { userId, permission } });
});

export const removeMember = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (req.workspace.owner.toString() === userId) {
    throw new AppError('Cannot remove the workspace owner', 400);
  }

  const before = req.workspace.members.length;
  req.workspace.members = req.workspace.members.filter((m) => m.user.toString() !== userId);
  if (req.workspace.members.length === before) {
    throw new AppError('Member not found in workspace', 404);
  }

  await req.workspace.save();
  res.status(200).json({ success: true, message: 'Member removed from workspace' });
});
