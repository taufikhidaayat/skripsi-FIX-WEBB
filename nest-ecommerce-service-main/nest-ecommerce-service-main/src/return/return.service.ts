import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { RETURN_MESSAGE } from '../common/constants/return.constant';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import {
  createReturnSchema,
  updateReturnSchema,
  markReplacedSchema,
} from '../common/validation/return.schema';
import { OrderStatus } from '@prisma/client';
import { ERROR_CODE_DATA_NOT_FOUND } from '../common/constants/status.constant';

@Injectable()
export class ReturnService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @HandleErrors(RETURN_MESSAGE.SUCCESS.RETRIEVE, RETURN_MESSAGE.FAILURE.RETRIEVE, [])
  async getAllReturns(query: {
    page?: number;
    limit?: number;
    search?: string;
    replaced?: 'all' | 'true' | 'false';
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const {
      page = 1,
      limit = 10,
      search,
      replaced = 'all',
      sortField = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const where: any = {};

    if (replaced === 'true') where.replacedFromDistributor = true;
    if (replaced === 'false') where.replacedFromDistributor = false;

    if (search) {
      where.OR = [
        { reason: { contains: search, mode: 'insensitive' } },
        { orderItem: { productName: { contains: search, mode: 'insensitive' } } },
        { orderItem: { order: { orderId: { contains: search, mode: 'insensitive' } } } },
      ];
    }

    const totalItems = await this.prisma.return.count({ where });

    const returns = await this.prisma.return.findMany({
      where,
      take: Number(limit),
      skip: (Number(page) - 1) * Number(limit),
      orderBy: { [sortField]: sortOrder },
      include: {
        orderItem: {
          include: {
            order: {
              select: {
                id: true,
                orderId: true,
                userId: true,
                user: { select: { name: true, email: true } },
              },
            },
          },
        },
      },
    });

    return {
      data: returns,
      meta: {
        page: Number(page),
        limit: Number(limit),
        totalItems,
        totalPages: Math.ceil(totalItems / Number(limit)),
      },
    };
  }

  @HandleErrors(RETURN_MESSAGE.SUCCESS.RETRIEVE, RETURN_MESSAGE.FAILURE.RETRIEVE, [])
  async getReturnsByOrderId(orderId: string, requesterId: string, requesterRole: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, userId: true },
    });

    if (!order) throw new Error(ERROR_CODE_DATA_NOT_FOUND);

    if (requesterRole !== 'ADMIN' && order.userId !== requesterId) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    const returns = await this.prisma.return.findMany({
      where: { orderItem: { orderId } },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        quantity: true,
        reason: true,
        photoUrl: true,
        createdAt: true,
        orderItem: {
          select: {
            id: true,
            productName: true,
            product: { select: { id: true, name: true, imageUrl: true } },
          },
        },
      },
    });

    return returns;
  }

  @HandleErrors(RETURN_MESSAGE.SUCCESS.RETRIEVE, RETURN_MESSAGE.FAILURE.RETRIEVE)
  async getReturnById(id: string) {
    const ret = await this.prisma.return.findUnique({
      where: { id },
      include: {
        orderItem: {
          include: {
            order: {
              include: {
                user: { select: { name: true, email: true, phone: true } },
              },
            },
            product: { select: { id: true, name: true, code: true, imageUrl: true } },
          },
        },
      },
    });
    if (!ret) throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    return ret;
  }

  @HandleErrors(RETURN_MESSAGE.SUCCESS.CREATE, RETURN_MESSAGE.FAILURE.CREATE)
  async createReturn(
    userId: string,
    body: {
      orderItemId: string;
      quantity: number | string;
      reason: string;
      adminNotes?: string;
      resolution?: 'REPLACEMENT' | 'REFUND';
    },
    file?: Express.Multer.File,
  ) {
    const data = createReturnSchema.parse(body);

    if (!file) {
      throw new Error(RETURN_MESSAGE.VALIDATION.PHOTO_REQUIRED);
    }

    const orderItem = await this.prisma.orderItem.findUnique({
      where: { id: data.orderItemId },
      include: {
        order: { select: { orderStatus: true } },
        returns: { select: { quantity: true } },
      },
    });

    if (!orderItem) throw new Error(ERROR_CODE_DATA_NOT_FOUND);

    if (
      orderItem.order.orderStatus !== OrderStatus.COMPLETED &&
      orderItem.order.orderStatus !== OrderStatus.DELIVERED
    ) {
      throw new Error(RETURN_MESSAGE.VALIDATION.ORDER_NOT_ELIGIBLE);
    }

    const alreadyReturned = orderItem.returns.reduce(
      (sum, r) => sum + r.quantity,
      0,
    );
    const available = orderItem.quantity - alreadyReturned;

    if (data.quantity > available) {
      throw new Error(
        RETURN_MESSAGE.VALIDATION.EXCEEDS_AVAILABLE_QUANTITY.replace(
          '{requested}',
          String(data.quantity),
        ).replace('{available}', String(available)),
      );
    }

    const uploadResult = await this.cloudinaryService.uploadImage(file);
    const photoUrl = uploadResult.secure_url;

    const unitPrice = Number(orderItem.priceAtOrder ?? 0);
    const refundAmount = unitPrice * data.quantity;

    const created = await this.prisma.return.create({
      data: {
        orderItemId: data.orderItemId,
        quantity: data.quantity,
        reason: data.reason,
        adminNotes: data.adminNotes,
        resolution: data.resolution,
        photoUrl,
        refundAmount,
        createdBy: userId,
      },
    });

    return created;
  }

  @HandleErrors(RETURN_MESSAGE.SUCCESS.UPDATE, RETURN_MESSAGE.FAILURE.UPDATE)
  async updateReturn(
    id: string,
    body: {
      quantity: number | string;
      reason: string;
      adminNotes?: string;
      resolution?: 'REPLACEMENT' | 'REFUND';
    },
    file?: Express.Multer.File,
  ) {
    const data = updateReturnSchema.parse(body);

    const ret = await this.prisma.return.findUnique({
      where: { id },
      include: {
        orderItem: {
          select: {
            quantity: true,
            priceAtOrder: true,
            returns: { select: { id: true, quantity: true } },
          },
        },
      },
    });

    if (!ret) throw new Error(ERROR_CODE_DATA_NOT_FOUND);

    if (ret.replacedFromDistributor) {
      throw new Error(RETURN_MESSAGE.VALIDATION.CANNOT_EDIT_REPLACED);
    }

    // Sisa kuota retur, tidak menghitung retur ini sendiri.
    const otherReturned = ret.orderItem.returns
      .filter((r) => r.id !== id)
      .reduce((sum, r) => sum + r.quantity, 0);
    const available = ret.orderItem.quantity - otherReturned;

    if (data.quantity > available) {
      throw new Error(
        RETURN_MESSAGE.VALIDATION.EXCEEDS_AVAILABLE_QUANTITY.replace(
          '{requested}',
          String(data.quantity),
        ).replace('{available}', String(available)),
      );
    }

    let photoUrl = ret.photoUrl;
    if (file) {
      const uploadResult = await this.cloudinaryService.uploadImage(file);
      photoUrl = uploadResult.secure_url;
    }

    const unitPrice = Number(ret.orderItem.priceAtOrder ?? 0);
    const refundAmount = unitPrice * data.quantity;

    const updated = await this.prisma.return.update({
      where: { id },
      data: {
        quantity: data.quantity,
        reason: data.reason,
        // String kosong → null agar catatan benar-benar terhapus.
        adminNotes: data.adminNotes?.trim() ? data.adminNotes : null,
        resolution: data.resolution,
        photoUrl,
        refundAmount,
      },
    });

    return updated;
  }

  @HandleErrors(
    RETURN_MESSAGE.SUCCESS.MARK_REPLACED,
    RETURN_MESSAGE.FAILURE.MARK_REPLACED,
  )
  async markAsReplaced(
    userId: string,
    id: string,
    body: { replacementNotes?: string },
  ) {
    markReplacedSchema.parse(body);

    const ret = await this.prisma.return.findUnique({
      where: { id },
      include: { orderItem: { select: { productId: true } } },
    });

    if (!ret) throw new Error(ERROR_CODE_DATA_NOT_FOUND);

    if (ret.replacedFromDistributor) {
      throw new Error(RETURN_MESSAGE.VALIDATION.ALREADY_REPLACED);
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: ret.orderItem.productId },
        data: { stock: { increment: ret.quantity } },
      });

      return tx.return.update({
        where: { id },
        data: {
          replacedFromDistributor: true,
          replacedAt: new Date(),
          replacedBy: userId,
          replacementNotes: body.replacementNotes,
        },
      });
    });
  }

  @HandleErrors(RETURN_MESSAGE.SUCCESS.RETRIEVE, RETURN_MESSAGE.FAILURE.RETRIEVE)
  async getReturnSummary(year: string, month?: string, date?: string) {
    let startDate: Date;
    let endDate: Date;

    if (date) {
      const [y, m, d] = date.split('-').map(Number);
      startDate = new Date(y, m - 1, d);
      endDate = new Date(y, m - 1, d + 1);
    } else if (year === 'all') {
      startDate = new Date('2000-01-01');
      endDate = new Date('2100-01-01');
    } else if (month) {
      startDate = new Date(Number(year), Number(month) - 1, 1);
      endDate = new Date(Number(year), Number(month), 1);
    } else {
      startDate = new Date(Number(year), 0, 1);
      endDate = new Date(Number(year) + 1, 0, 1);
    }

    const aggregate = await this.prisma.return.aggregate({
      _sum: { refundAmount: true, quantity: true },
      _count: { id: true },
      where: { createdAt: { gte: startDate, lt: endDate } },
    });

    const recoveredAggregate = await this.prisma.return.aggregate({
      _sum: { refundAmount: true, quantity: true },
      _count: { id: true },
      where: {
        createdAt: { gte: startDate, lt: endDate },
        replacedFromDistributor: true,
      },
    });

    const totalLoss = Number(aggregate._sum.refundAmount ?? 0);
    const totalRecovered = Number(recoveredAggregate._sum.refundAmount ?? 0);

    return {
      totalReturns: aggregate._count.id ?? 0,
      totalQuantity: Number(aggregate._sum.quantity ?? 0),
      totalLoss,
      totalRecovered,
      netLoss: totalLoss - totalRecovered,
      pendingReplacement:
        (aggregate._count.id ?? 0) - (recoveredAggregate._count.id ?? 0),
    };
  }

  // Rincian retur untuk satu periode — dipakai untuk export laporan retur ke Excel.
  @HandleErrors(RETURN_MESSAGE.SUCCESS.RETRIEVE, RETURN_MESSAGE.FAILURE.RETRIEVE)
  async getReturnReportDetail(year: string, month?: string, date?: string) {
    let startDate: Date;
    let endDate: Date;

    if (date) {
      const [y, m, d] = date.split('-').map(Number);
      startDate = new Date(y, m - 1, d);
      endDate = new Date(y, m - 1, d + 1);
    } else if (year === 'all') {
      startDate = new Date('2000-01-01');
      endDate = new Date('2100-01-01');
    } else if (month) {
      startDate = new Date(Number(year), Number(month) - 1, 1);
      endDate = new Date(Number(year), Number(month), 1);
    } else {
      startDate = new Date(Number(year), 0, 1);
      endDate = new Date(Number(year) + 1, 0, 1);
    }

    const returns = await this.prisma.return.findMany({
      where: { createdAt: { gte: startDate, lt: endDate } },
      orderBy: { createdAt: 'asc' },
      select: {
        createdAt: true,
        quantity: true,
        reason: true,
        refundAmount: true,
        resolution: true,
        replacedFromDistributor: true,
        adminNotes: true,
        orderItem: {
          select: {
            productName: true,
            product: { select: { name: true } },
            order: {
              select: { orderId: true, user: { select: { name: true } } },
            },
          },
        },
      },
    });

    const rows = returns.map((r) => ({
      orderId: r.orderItem?.order?.orderId ?? null,
      date: r.createdAt.toISOString(),
      productName: r.orderItem?.product?.name ?? r.orderItem?.productName ?? null,
      customerName: r.orderItem?.order?.user?.name ?? null,
      quantity: r.quantity,
      reason: r.reason,
      refundAmount: Number(r.refundAmount),
      resolution: r.resolution ?? null,
      replacedFromDistributor: r.replacedFromDistributor,
      adminNotes: r.adminNotes ?? null,
    }));

    const totalLoss = rows.reduce((sum, r) => sum + r.refundAmount, 0);
    const totalRecovered = rows
      .filter((r) => r.replacedFromDistributor)
      .reduce((sum, r) => sum + r.refundAmount, 0);

    return {
      returnReport: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        totalReturns: rows.length,
        totalQuantity: rows.reduce((sum, r) => sum + r.quantity, 0),
        totalLoss,
        totalRecovered,
        netLoss: totalLoss - totalRecovered,
        returns: rows,
      },
    };
  }
}
