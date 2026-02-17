import { z } from 'zod';

export const createCameraSchema = z.object({
  name: z.string().min(1).max(50),
  location: z.string().max(50).optional(),
});

export const updateCameraSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  location: z.string().max(50).optional(),
  isOnline: z.boolean().optional(),
});

export const updateUserSettingsSchema = z.object({
  barkNotificationsEnabled: z.boolean().optional(),
  movementNotificationsEnabled: z.boolean().optional(),
  quietHoursStart: z.string().nullable().optional(),
  quietHoursEnd: z.string().nullable().optional(),
});

export const createCameraShareSchema = z.object({
  cameraId: z.string().uuid(),
  sharedWithUserId: z.string(),
  permissionLevel: z.enum(['view', 'control']),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
