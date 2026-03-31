import { z } from 'zod';

export const uuidSchema = z.string().uuid({
  message: 'Invalid UUID format',
});

export const getPaymentByIdSchema = z.object({
  id: uuidSchema,
});

export const createPaymentSchema = z.object({
  orderId: uuidSchema,
  paymentProof: z.string().url().optional(),
});

export const updatePaymentSchema = z.object({
  id: uuidSchema,
  paymentStatus: z
    .enum(['PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED'])
    .optional(),
});
