import { z } from 'zod';

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

export const updateWorkspaceSettingsSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  plan: z.enum(['Free', 'Pro']).optional(),
  rolePermissions: z
    .array(
      z.object({
        role: z.enum(['Owner', 'Manager', 'Member', 'Viewer']),
        manageTeam: z.boolean(),
        manageProjects: z.boolean(),
        createTasks: z.boolean(),
        fullEdit: z.boolean(),
        billing: z.boolean(),
      })
    )
    .optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  permission: z.enum(['Manager', 'Member', 'Viewer']).default('Member'),
});

export const updateMemberRoleSchema = z.object({
  permission: z.enum(['Owner', 'Manager', 'Member', 'Viewer']),
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(100),
  tag: z.string().trim().max(40).optional(),
  color: z.string().trim().max(20).optional(),
  status: z.enum(['Planning', 'Active', 'Review', 'Completed', 'Archived']).optional(),
  health: z.enum(['On track', 'At risk', 'On hold']).optional(),
  dueDate: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()),
  members: z.array(z.string()).optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

const subtaskInputSchema = z.object({
  _id: z.string().optional(),
  text: z.string().trim().min(1).max(200),
  done: z.boolean().default(false),
});

export const createTaskSchema = z.object({
  projectId: z.string().min(1, 'projectId is required'),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(3000).optional(),
  category: z.string().trim().max(40).optional(),
  status: z.enum(['To do', 'In progress', 'Review', 'Done']).optional(),
  priority: z.enum(['Low', 'Medium', 'High']).optional(),
  assignee: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  order: z.number().int().optional(),
  subtasks: z.array(subtaskInputSchema).optional(),
});

export const updateTaskSchema = createTaskSchema.omit({ projectId: true }).partial();

export const addCommentSchema = z.object({
  text: z.string().trim().min(1, 'Comment cannot be empty').max(1000),
});

export const createTimeLogSchema = z.object({
  taskId: z.string().min(1),
  projectId: z.string().min(1),
  durationSec: z.number().int().min(1),
  startedAt: z.string().optional(),
  endedAt: z.string().optional(),
});
