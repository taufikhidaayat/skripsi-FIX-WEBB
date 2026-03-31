import { Product } from '@prisma/client';

export interface ProductPriceInput {
  quantity: number;
  product: Product;
}
