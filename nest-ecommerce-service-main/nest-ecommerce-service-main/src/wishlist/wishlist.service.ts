import { Injectable } from '@nestjs/common';
import { WISHLIST_MESSAGE } from '../common/constants/wishlist.constant';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class WishlistService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors(WISHLIST_MESSAGE.SUCCESS.RETRIEVE, WISHLIST_MESSAGE.FAILURE.RETRIEVE)
  async getWishlist(userId: string) {
    const items = await this.prisma.wishlist.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        product: {
          include: {
            category: { select: { name: true } },
            brand: { select: { name: true } },
          },
        },
      },
    });

    // Flatten into product shapes the storefront product card already understands.
    return items.map((item) => ({
      ...item.product,
      categoryName: item.product.category?.name ?? null,
      brandName: item.product.brand?.name ?? null,
      category: undefined,
      brand: undefined,
      wishlistId: item.id,
      wishlistedAt: item.createdAt,
    }));
  }

  @HandleErrors(WISHLIST_MESSAGE.SUCCESS.RETRIEVE, WISHLIST_MESSAGE.FAILURE.RETRIEVE)
  async getWishlistProductIds(userId: string) {
    const items = await this.prisma.wishlist.findMany({
      where: { userId },
      select: { productId: true },
    });

    return items.map((item) => item.productId);
  }

  @HandleErrors(WISHLIST_MESSAGE.SUCCESS.CREATE, WISHLIST_MESSAGE.FAILURE.CREATE)
  async addWishlist(userId: string, productId: string) {
    if (!productId) {
      throw new Error('productId is required');
    }

    // Idempotent: re-adding an existing favourite is a no-op success.
    const existing = await this.prisma.wishlist.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.wishlist.create({
      data: { userId, productId },
    });
  }

  @HandleErrors(WISHLIST_MESSAGE.SUCCESS.DELETE, WISHLIST_MESSAGE.FAILURE.DELETE)
  async removeWishlist(userId: string, productId: string) {
    await this.prisma.wishlist.deleteMany({
      where: { userId, productId },
    });

    return { message: 'Removed from wishlist', productId };
  }
}
