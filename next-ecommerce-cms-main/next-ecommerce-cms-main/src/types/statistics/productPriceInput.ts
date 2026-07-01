export interface ProductPriceInput {
  quantity: number,
  price: number,
  discountPercentage: number,
  minQuantityForDiscount: number,
  bulkDiscountPrice: number,
  bulkDiscountEnabled?: boolean,
}
