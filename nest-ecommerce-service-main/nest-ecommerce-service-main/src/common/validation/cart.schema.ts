import { z } from 'zod';

export const uuidSchema = z.string().uuid({
  message: 'Invalid UUID format',
});

export const getCartsByUserIdSchema = z.object({
  id: uuidSchema,
});

export const getCartByIdSchema = z.object({
  id: uuidSchema,
});

export const createCartSchema = z.object({
  userId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().min(1, 'Quantity is required'),
  priceType: z.string().min(1, 'Price type is required'),
});

export const updateCartSchema = createCartSchema
  .extend({
    id: uuidSchema,
  })
  .partial();
