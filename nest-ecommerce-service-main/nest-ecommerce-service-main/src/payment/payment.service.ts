import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  createPaymentSchema,
  updatePaymentSchema,
} from '../common/validation/payment.schema';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { PAYMENT_MESSAGE } from '../common/constants/payment.constant';
import { PaymentStatus } from '../common/enum/payment-status.enum';
import { OrderStatus } from '../common/enum/order-status.enum';
import { STATUS_FAILURE } from '../common/constants/status.constant';
import { generateId } from '../common/utils/generateId.util';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';

@Injectable()
export class PaymentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @HandleErrors(PAYMENT_MESSAGE.SUCCESS.CREATE, PAYMENT_MESSAGE.FAILURE.CREATE)
  async createPayment(
    userId: string,
    data: { orderId: string },
    file: Express.Multer.File,
  ) {
    createPaymentSchema.parse(data);

    // Tolak pengiriman bukti ganda untuk order yang sama. Cek per-order (orderId)
    // berdasarkan paymentStatus — order lain yang masih UNPAID tetap bisa membayar.
    const existingPayment = await this.prisma.payment.findUnique({
      where: { orderId: data.orderId },
      select: { paymentStatus: true },
    });

    if (!existingPayment) {
      throw new NotFoundException(PAYMENT_MESSAGE.FAILURE.NOT_FOUND);
    }

    if (existingPayment.paymentStatus === PaymentStatus.PENDING) {
      throw new HttpException(
        { status: STATUS_FAILURE, message: PAYMENT_MESSAGE.FAILURE.ALREADY_SUBMITTED },
        HttpStatus.CONFLICT,
      );
    }

    if (existingPayment.paymentStatus === PaymentStatus.CONFIRMED) {
      throw new HttpException(
        { status: STATUS_FAILURE, message: PAYMENT_MESSAGE.FAILURE.ALREADY_PAID },
        HttpStatus.CONFLICT,
      );
    }

    const transactionId = generateId('TRX');

    let paymentProof = '';

    if (file) {
      paymentProof = await this.cloudinaryService.uploadAndValidateImage(file);
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { orderId: data.orderId },
        data: {
          paymentProof,
          paymentStatus: PaymentStatus.PENDING,
          transactionId,
          order: {
            update: {
              paymentStatus: PaymentStatus.PENDING,
            },
          },
        },
        include: {
          order: true,
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: data.orderId,
          status: PaymentStatus.PENDING,
          notes: 'Verify payment proof',
          createdBy: userId,
        },
      });

      return {
        id: updatedPayment.id,
        orderId: updatedPayment.orderId,
        paymentStatus: updatedPayment.paymentStatus,
        paymentProof: updatedPayment.paymentProof,
        transactionId: updatedPayment.transactionId,
      };
    });
  }

  @HandleErrors(PAYMENT_MESSAGE.SUCCESS.UPDATE, PAYMENT_MESSAGE.FAILURE.UPDATE)
  async verifyPayment(userId: string, id: string) {
    updatePaymentSchema.parse({ id });

    const updatedPayment = await this.prisma.$transaction(async (prisma) => {
      const paymentUpdate = await prisma.payment.update({
        where: { id },
        data: { paymentStatus: PaymentStatus.CONFIRMED },
      });

      const orderUpdate = await prisma.order.update({
        where: { id: paymentUpdate.orderId },
        data: {
          paymentStatus: PaymentStatus.CONFIRMED,
          orderStatus: OrderStatus.PAID,
          histories: {
            create: {
              status: OrderStatus.PAID,
              createdBy: userId,
            },
          },
          payment: {
            update: {
              where: { id },
              data: { paidAt: new Date() },
            },
          },
        },
        include: {
          histories: true,
          payment: true,
        },
      });

      return { paymentUpdate, orderUpdate };
    });

    return updatedPayment.paymentUpdate;
  }

  @HandleErrors(PAYMENT_MESSAGE.SUCCESS.UPDATE, PAYMENT_MESSAGE.FAILURE.UPDATE)
  async rejectPayment(userId: string, id: string) {
    updatePaymentSchema.parse({ id });

    const updatedPayment = await this.prisma.$transaction(async (prisma) => {
      const paymentUpdate = await prisma.payment.update({
        where: { id },
        data: {
          paymentStatus: PaymentStatus.REJECTED,
        },
        include: {
          order: {
            include: { items: true },
          },
        },
      });

      for (const item of paymentUpdate.order.items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }

      const orderUpdate = await prisma.order.update({
        where: { id: paymentUpdate.orderId },
        data: {
          paymentStatus: PaymentStatus.REJECTED,
          orderStatus: OrderStatus.CANCELLED,
          histories: {
            create: {
              status: OrderStatus.CANCELLED,
              createdBy: userId,
            },
          },
        },
        include: {
          histories: true,
          payment: true,
        },
      });

      return { paymentUpdate, orderUpdate };
    });

    return updatedPayment.paymentUpdate;
  }
}
