import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { PointTransactionType, Prisma } from '@prisma/client';

export const POINT_EARN_RATE = 0.01;
export const POINT_REDEEM_CAP_RATIO = 0.5;
export const POINT_MIN_REVIEW_LENGTH = 10;

@Injectable()
export class PointService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors('Saldo poin berhasil diambil', 'Gagal mengambil saldo poin', { points: 0 })
  async getBalance(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { points: true },
    });
    return { points: user?.points ?? 0 };
  }

  @HandleErrors('Riwayat poin berhasil diambil', 'Gagal mengambil riwayat poin', { data: [], meta: { page: 1, limit: 20, totalItems: 0, totalPages: 0 } })
  async getHistory(userId: string, page = 1, limit = 20) {
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));

    const where = { userId };

    const [totalItems, transactions] = await Promise.all([
      this.prisma.pointTransaction.count({ where }),
      this.prisma.pointTransaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
        include: {
          order: { select: { id: true, orderId: true } },
        },
      }),
    ]);

    return {
      data: transactions,
      meta: {
        page: safePage,
        limit: safeLimit,
        totalItems,
        totalPages: Math.ceil(totalItems / safeLimit),
      },
    };
  }

  /**
   * Award points untuk review pertama kali pada order item tertentu.
   * Idempotent: jika ProductRating sudah punya pointsAwarded > 0, skip.
   * Harus dipanggil dalam Prisma transaction agar atomic.
   */
  async awardReviewPoints(
    tx: Prisma.TransactionClient,
    args: {
      userId: string;
      productRatingId: string;
      orderItemId: string;
      orderId: string | null;
      comment: string | null | undefined;
    },
  ): Promise<number> {
    const rating = await tx.productRating.findUnique({
      where: { id: args.productRatingId },
      select: { pointsAwarded: true },
    });

    if (!rating || rating.pointsAwarded > 0) return 0;

    const commentLength = (args.comment ?? '').trim().length;
    if (commentLength < POINT_MIN_REVIEW_LENGTH) return 0;

    const orderItem = await tx.orderItem.findUnique({
      where: { id: args.orderItemId },
      select: { priceAtOrder: true, quantity: true, orderId: true },
    });
    if (!orderItem) return 0;

    const itemTotal =
      Number(orderItem.priceAtOrder ?? 0) * Number(orderItem.quantity ?? 0);
    const pointsToAward = Math.floor(itemTotal * POINT_EARN_RATE);
    if (pointsToAward <= 0) return 0;

    await tx.user.update({
      where: { id: args.userId },
      data: { points: { increment: pointsToAward } },
    });

    await tx.productRating.update({
      where: { id: args.productRatingId },
      data: { pointsAwarded: pointsToAward },
    });

    await tx.pointTransaction.create({
      data: {
        userId: args.userId,
        orderId: args.orderId ?? orderItem.orderId,
        amount: pointsToAward,
        type: PointTransactionType.EARN_REVIEW,
        description: 'Poin dari ulasan produk',
      },
    });

    return pointsToAward;
  }

  /**
   * Deduct redeemed points saat order dibuat.
   * Validate: balance cukup, ≤ 50% total.
   * Harus dipanggil dalam Prisma transaction.
   */
  async redeemPoints(
    tx: Prisma.TransactionClient,
    args: {
      userId: string;
      orderId: string;
      pointsToRedeem: number;
      totalOrderPrice: number;
    },
  ): Promise<void> {
    const pts = Math.floor(args.pointsToRedeem);
    if (pts <= 0) return;

    const maxAllowed = Math.floor(args.totalOrderPrice * POINT_REDEEM_CAP_RATIO);
    if (pts > maxAllowed) {
      throw new Error(
        `Maksimum poin yang dapat digunakan adalah ${maxAllowed} (50% dari total)`,
      );
    }

    const user = await tx.user.findUnique({
      where: { id: args.userId },
      select: { points: true },
    });
    if (!user || user.points < pts) {
      throw new Error('Saldo poin tidak mencukupi');
    }

    await tx.user.update({
      where: { id: args.userId },
      data: { points: { decrement: pts } },
    });

    await tx.pointTransaction.create({
      data: {
        userId: args.userId,
        orderId: args.orderId,
        amount: -pts,
        type: PointTransactionType.REDEEM_ORDER,
        description: 'Poin digunakan saat checkout',
      },
    });
  }
}
