import { z } from 'zod';

export const uuidSchema = z.string().uuid({
  message: 'Invalid UUID format',
});

export const getExpenseByIdSchema = z.object({
  id: uuidSchema,
});

export const createExpenseSchema = z.object({
  name: z.string().min(1, 'Expense name is required'),
  quantity: z.number().int().positive('Quantity must be greater than 0'),
  unitPrice: z.number().positive('Unit price must be greater than 0'),
  transactionDate: z.string().min(1, 'Transaction date is required'),
  note: z.string().optional(),
});

export const updateExpenseSchema = z.object({
  id: uuidSchema,
});
