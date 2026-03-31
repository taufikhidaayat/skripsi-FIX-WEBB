import { z } from 'zod';

export const uuidSchema = z.string().uuid({
  message: 'Invalid UUID format',
});

export const getAnnouncementByIdSchema = z.object({
  id: uuidSchema,
});

export const createAnnouncementSchema = z.object({
  title: z.string().min(1, 'Announcement title is required'),
  content: z.string().min(1, 'Announcement content is required'),
  isActive: z.boolean().optional().default(true),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const updateAnnouncementSchema = z.object({
  id: uuidSchema,
});
