import { ProductPriceInput } from '../dto/statistics/product-price-input.dto';

/**
 * Calculate the unit price of a product based on its quantity and discount.
 */
export function calculateUnitPrice({
  quantity,
  product,
}: ProductPriceInput): number {
  const {
    price,
    discountPercentage = 0,
    minQuantityForDiscount = 0,
    bulkDiscountPrice = 0,
    bulkDiscountEnabled = true,
  } = product;

  const minQty =
    typeof minQuantityForDiscount === 'string'
      ? parseInt(minQuantityForDiscount)
      : minQuantityForDiscount;

  const discountedPrice = price - (discountPercentage / 100) * price;

  const qualifiesForBulk =
    bulkDiscountEnabled && quantity >= minQty && bulkDiscountPrice > 0;

  if (qualifiesForBulk) {
    return Math.min(bulkDiscountPrice, discountedPrice);
  }

  return discountedPrice;
}

/**
 * Calculate the subtotal price of a product based on its quantity and discount.
 */
export function calculateSubtotalPrice(input: ProductPriceInput): number {
  const unitPrice = calculateUnitPrice(input);
  return unitPrice * input.quantity;
}

/**
 * Calculate the total price of a list of products.
 */
export function calculateTotalPrice(items: ProductPriceInput[]): number {
  return items.reduce((total, item) => total + calculateSubtotalPrice(item), 0);
}
