import { z } from 'zod';

export const uuidSchema = z.string().uuid({
  message: 'Invalid UUID format',
});

export const getBrandByIdSchema = z.object({
  id: uuidSchema,
});

export const createBrandSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  logoUrl: z.string().optional(),
});

export const updateBrandSchema = createBrandSchema.partial();
