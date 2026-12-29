import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long'),
  roleTitle: z.string().trim().max(60).optional(),
  workspaceName: z.string().trim().min(2).max(80).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  roleTitle: z.string().trim().max(60).optional(),
  location: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(300).optional(),
  availability: z.enum(['Free', 'Busy', 'Away']).optional(),
  twoFactor: z.boolean().optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
  notifPrefs: z
    .object({
      assignments: z.boolean().optional(),
      mentions: z.boolean().optional(),
      dueReminders: z.boolean().optional(),
    })
    .optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(128, 'Password is too long'),
});
