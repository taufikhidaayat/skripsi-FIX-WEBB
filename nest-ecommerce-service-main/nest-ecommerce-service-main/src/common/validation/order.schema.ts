import { z } from 'zod';

export const uuidSchema = z.string().uuid({
  message: 'Invalid UUID format',
});

export const getOrderByIdSchema = z.object({
  id: uuidSchema,
});

export const createOrderSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  orderType: z.enum(['PICKUP', 'DELIVERY']).optional().default('PICKUP'),
  deliveryAddress: z.string().min(1).optional(),
  deliveryPhone: z.string().min(1).optional(),
  deliveryNotes: z.string().optional(),
  deliveryLatitude: z.number().optional(),
  deliveryLongitude: z.number().optional(),
});

export const updateOrderSchema = z.object({
  orderStatus: z
    .enum([
      'PENDING',
      'PAID',
      'PROCESSING',
      'READY_FOR_PICKUP',
      'SHIPPED',
      'ON_DELIVERY',
      'DELIVERED',
      'DELIVERY_FAILED',
      'COMPLETED',
      'CANCELLED',
    ])
    .optional(),
  paymentStatus: z
    .enum(['PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED'])
    .optional(),
});
