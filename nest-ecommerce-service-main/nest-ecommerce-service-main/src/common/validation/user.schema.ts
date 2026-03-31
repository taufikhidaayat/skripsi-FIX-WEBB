import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const loginUserSchema = z.object({
  email: z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const uuidSchema = z.string().uuid({
  message: 'Invalid UUID format',
});

export const getUserByIdSchema = z.object({
  id: uuidSchema,
});

export const updateUserSchema = createUserSchema.partial();
