import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  price: z.string().min(1, 'Price is required'),
  stock: z.string().min(1, 'Stock is required'),
  // price: z.number().positive('Price must be greater than 0'),
  // stock: z.number().int().nonnegative('Stock must be a positive integer'),
  categoryId: z.string().uuid().optional(),
});

export const updateProductSchema = createProductSchema.partial();
