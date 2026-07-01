import { z } from 'zod';

export const createReturnSchema = z.object({
  orderItemId: z.string().uuid('Invalid orderItemId'),
  quantity: z.coerce.number().int().positive('Quantity must be positive'),
  reason: z.string().min(3, 'Reason must be at least 3 characters'),
  adminNotes: z.string().optional(),
  // Hasil retur ke pelanggan: tukar barang atau uang kembali. Opsional di API
  // (backward-compat) — form CMS yang mewajibkan pemilihan.
  resolution: z.enum(['REPLACEMENT', 'REFUND']).optional(),
});

export const updateReturnSchema = z.object({
  quantity: z.coerce.number().int().positive('Quantity must be positive'),
  reason: z.string().min(3, 'Reason must be at least 3 characters'),
  adminNotes: z.string().optional(),
  resolution: z.enum(['REPLACEMENT', 'REFUND']).optional(),
});

export const markReplacedSchema = z.object({
  replacementNotes: z.string().optional(),
});
