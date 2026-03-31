import { z } from 'zod';

export const uuidSchema = z.string().uuid({
  message: 'Invalid UUID format',
});

export const getDistributorByIdSchema = z.object({
  id: uuidSchema,
});

export const createDistributorSchema = z.object({
  name: z.string().min(1, 'Distributor name is required'),
  transactionDate: z.string().min(1, 'Transaction date is required'),
  amount: z.number().positive('Amount must be greater than 0'),
  note: z.string().optional(),
});

export const updateDistributorSchema = z.object({
  id: uuidSchema,
});
