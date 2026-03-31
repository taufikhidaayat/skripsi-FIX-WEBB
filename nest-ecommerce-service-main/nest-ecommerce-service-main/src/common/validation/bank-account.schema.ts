import { z } from 'zod';

export const uuidSchema = z.string().uuid({
  message: 'Invalid UUID format',
});

export const getBankAccountByIdSchema = z.object({
  id: uuidSchema,
});

export const createBankAccountSchema = z
  .object({
    bankName: z.string().min(1, 'Bank name is required'),
    bankAccountNumber: z.string().min(1, 'Bank account number is required'),
    accountHolderName: z.string().min(1, 'Account holder name is required'),
  })
  .partial();

export const updateBankAccountSchema = createBankAccountSchema;
