import { ForbiddenException, Injectable } from '@nestjs/common';
import { CART_MESSAGE } from '../common/constants/cart.constant';
import { ERROR_CODE_DATA_NOT_FOUND } from '../common/constants/status.constant';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  createCartSchema,
  getCartByIdSchema,
  getCartsByUserIdSchema,
  updateCartSchema,
} from '../common/validation/cart.schema';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors(CART_MESSAGE.SUCCESS.RETRIEVE, CART_MESSAGE.FAILURE.RETRIEVE)
  async getCartsByUserId(id: string) {
    getCartsByUserIdSchema.parse({ id });

    const carts = await this.prisma.cartItem.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      include: {
        product: {
          select: {
            imageUrl: true,
            name: true,
            price: true,
            unit: true,
            discountPercentage: true,
            discountPrice: true,
            minQuantityForDiscount: true,
            bulkDiscountPrice: true,
            stock: true,
          },
        },
      },
    });

    if (!carts) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    return {
      itemOrder: carts,
    };
  }

  @HandleErrors(CART_MESSAGE.SUCCESS.CREATE, CART_MESSAGE.FAILURE.CREATE)
  async createCart(
    userId: string,
    data: {
      productId: string;
      quantity: number;
      priceType: string;
    },
  ) {
    const fullData = { userId, ...data };

    createCartSchema.parse(fullData);

    const existingCartItem = await this.prisma.cartItem.findFirst({
      where: {
        userId,
        productId: data.productId,
      },
    });

    if (existingCartItem) {
      return await this.updateCart(existingCartItem.id, userId, {
        quantity: existingCartItem.quantity + data.quantity,
      });
    }

    const newCart = await this.prisma.cartItem.create({
      data: fullData,
    });

    return newCart;
  }

  @HandleErrors(CART_MESSAGE.SUCCESS.CREATE, CART_MESSAGE.FAILURE.CREATE)
  async reorderCart(userId: string, orderId: string) {
    const orderItems = await this.prisma.orderItem.findMany({
      where: { orderId },
      select: {
        productId: true,
        quantity: true,
        priceType: true,
      },
    });

    if (!orderItems.length) {
      throw new Error('No items found in this order.');
    }

    const existingCartItems = await this.prisma.cartItem.findMany({
      where: { userId },
    });

    if (existingCartItems.length > 0) {
      await this.prisma.cartItem.deleteMany({ where: { userId } });
    }

    const newCartItems = await this.prisma.cartItem.createMany({
      data: orderItems.map((item) => ({
        userId,
        productId: item.productId,
        quantity: item.quantity,
        priceType: item.priceType,
      })),
    });

    return {
      message: 'Cart updated with reordered items.',
      count: newCartItems.count,
    };
  }

  @HandleErrors(CART_MESSAGE.SUCCESS.UPDATE, CART_MESSAGE.FAILURE.UPDATE)
  async updateCart(id: string, userId: string, data: { quantity: number }) {
    updateCartSchema.parse({ id });

    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id },
      select: {
        productId: true,
        userId: true,
      },
    });

    if (!cartItem || cartItem.userId !== userId) {
      throw new Error('Unauthorized or cart item not found');
    }

    const product = await this.prisma.product.findUnique({
      where: { id: cartItem.productId },
      select: {
        minQuantityForDiscount: true,
      },
    });

    if (!product) {
      throw new Error('Product not found');
    }

    const priceType =
      data.quantity < (product.minQuantityForDiscount || 0)
        ? 'REGULAR'
        : 'WHOLESALE';

    const updatedCart = await this.prisma.cartItem.update({
      where: { id },
      data: {
        ...data,
        priceType,
      },
    });

    return updatedCart;
  }

  @HandleErrors(CART_MESSAGE.SUCCESS.DELETE, CART_MESSAGE.FAILURE.DELETE)
  async deleteCartById(userId: string, id: string) {
    getCartByIdSchema.parse({ id });

    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id },
      select: {
        userId: true,
      },
    });

    if (!cartItem || cartItem.userId !== userId) {
      throw new ForbiddenException(
        'You are not allowed to delete this cart item',
      );
    }

    await this.prisma.cartItem.delete({
      where: { id },
    });

    return { message: 'Cart item deleted' };
  }

  @HandleErrors(CART_MESSAGE.SUCCESS.DELETE, CART_MESSAGE.FAILURE.DELETE)
  async deleteCartsByUserId(userId: string) {
    getCartsByUserIdSchema.parse({ id: userId });

    // The current implementation does not handle the case when userId does not exist
    await this.prisma.cartItem.deleteMany({
      where: { userId },
    });

    return { message: 'All cart items deleted for the user' };
  }
}
