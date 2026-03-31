import { z } from 'zod';

export const uuidSchema = z.string().uuid({
  message: 'Invalid UUID format',
});

export const getCategoryByIdSchema = z.object({
  id: uuidSchema,
});

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
});

export const updateCategorySchema = createCategorySchema.partial();
