import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  createOrderSchema,
  getOrderByIdSchema,
  updateOrderSchema,
} from '../common/validation/order.schema';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { ERROR_CODE_DATA_NOT_FOUND } from '../common/constants/status.constant';
import { ORDER_MESSAGE } from '../common/constants/order.constant';
import { PaymentMethod } from '../common/enum/payment-method.enum';
import { generateId } from '../common/utils/generateId.util';
import {
  calculateSubtotalPrice,
  calculateTotalPrice,
  calculateUnitPrice,
} from '../common/utils/product-pricing.util';
import { formatRemainingTime } from '../common/utils/format-remaining-time.util';
import { getPaymentMethodCooldownSeconds } from '../common/utils/payment-cooldown';
import { OrderStatus, OrderType, PaymentStatus } from '@prisma/client';
import { DEFAULT_USER_SYSTEM } from '../common/constants/general.constant';
import { JwtPayload } from '../common/dto/interface/jwt-payload.interface';
import { RoleUser } from '../common/enum/role-user.enum';
import { OrderSource } from '../common/enum/orde-source.enum';
import { StoreSettingsService } from '../store-settings/store-settings.service';
import { calculateEuclideanDistance } from '../common/utils/distance.util';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';

@Injectable()
export class OrderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storeSettingsService: StoreSettingsService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @HandleErrors(
    ORDER_MESSAGE.SUCCESS.RETRIEVE,
    ORDER_MESSAGE.FAILURE.RETRIEVE,
  )
  async checkFirstPurchaseDiscount(userId: string) {
    // Check if user already has any order that used the first purchase discount
    const orderWithDiscount = await this.prisma.order.findFirst({
      where: {
        userId,
        firstPurchaseDiscount: true,
      },
      select: { id: true },
    });

    if (orderWithDiscount) {
      return { eligible: false, discountPercent: 0 };
    }

    const storeSettingsResponse =
      await this.storeSettingsService.getStoreSettings();
    // getStoreSettings() is wrapped by @HandleErrors, so actual data is in .data
    const storeSettings = (storeSettingsResponse as any).data ?? storeSettingsResponse;

    if (!storeSettings.firstPurchaseDiscountEnabled) {
      return { eligible: false, discountPercent: 0 };
    }

    return {
      eligible: true,
      discountPercent: storeSettings.firstPurchaseDiscountPercent,
    };
  }

  @HandleErrors(
    ORDER_MESSAGE.SUCCESS.RETRIEVE,
    ORDER_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAllOrders(query: {
    page?: number;
    limit?: number;
    search?: string;
    sortField?: string;
    filterPaymentStatus?: PaymentStatus;
    filterOrderStatus?: OrderStatus;
    filterPaymentMethod?: PaymentMethod;
    filterOrderSource?: OrderSource;
    filterOrderType?: OrderType;
    sortOrder?: 'asc' | 'desc';
  }) {
    const {
      page = 1,
      limit = 10,
      search,
      sortField = 'updatedAt',
      filterPaymentStatus,
      filterOrderStatus,
      filterPaymentMethod,
      filterOrderSource,
      filterOrderType,
      sortOrder = 'desc',
    } = query;

    const whereCondition: any = {};

    if (search) {
      whereCondition.OR = [
        {
          user: {
            name: {
              contains: search,
              mode: 'insensitive',
            },
          },
        },
        {
          orderId: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const orderSourcePrefixMap: Record<OrderSource, string> = {
      [OrderSource.ONLINE]: 'ORD-',
      [OrderSource.POS]: 'ADM-',
    };

    if (filterPaymentStatus) {
      whereCondition.paymentStatus = filterPaymentStatus;
    }

    if (filterOrderStatus) {
      whereCondition.orderStatus = filterOrderStatus;
    }

    if (filterPaymentMethod) {
      whereCondition.paymentMethod = filterPaymentMethod;
    }

    if (filterOrderSource) {
      const prefix = orderSourcePrefixMap[filterOrderSource];
      whereCondition.orderId = {
        startsWith: prefix,
      };
    }

    if (filterOrderType) {
      whereCondition.orderType = filterOrderType;
    }

    const totalItems = await this.prisma.order.count({
      where: whereCondition,
    });

    const orders = await this.prisma.order.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: {
        [sortField]: sortOrder,
      },
      where: whereCondition,
      include: {
        user: {
          select: {
            name: true,
          },
        },
      },
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data: orders,
      meta: {
        page,
        limit,
        totalPages,
        totalItems,
      },
    };
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.RETRIEVE, ORDER_MESSAGE.FAILURE.RETRIEVE)
  async getOrderById(user: JwtPayload, id: string) {
    getOrderByIdSchema.parse({ id });

    const userId = user.sub;

    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: true,
            productRating: {
              where: { userId },
              select: {
                id: true,
                rating: true,
                comment: true,
                isPublic: true,
                pointsAwarded: true,
                editCount: true,
              },
            },
          },
        },
        payment: true,
        histories: true,
      },
    });

    if (!order) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    if (order.userId !== user.sub && user.role !== RoleUser.ADMIN) {
      throw new Error('Unauthorized access to this order.');
    }

    const now = Date.now();
    const isExpired =
      order.paymentStatus === PaymentStatus.UNPAID &&
      new Date(order.createdAt).getTime() <= now - 24 * 60 * 60 * 1000;

    if (isExpired && order.orderStatus === OrderStatus.PENDING) {
      const updatedOrder = await this.prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }

        return tx.order.update({
          where: { id: order.id },
          data: {
            orderStatus: OrderStatus.CANCELLED,
            paymentStatus: PaymentStatus.CANCELLED,
            updatedBy: DEFAULT_USER_SYSTEM,
            histories: {
              create: {
                status: OrderStatus.CANCELLED,
                createdBy: DEFAULT_USER_SYSTEM,
                notes: 'Auto-cancelled: payment expired',
              },
            },
          },
          include: {
            histories: true,
          },
        });
      }, {
        // Restock per item + update order bisa banyak round-trip ke pooler.
        timeout: 15000,
        maxWait: 5000,
      });

      order.orderStatus = updatedOrder.orderStatus;
      order.paymentStatus = updatedOrder.paymentStatus;
      order.histories = updatedOrder.histories;
    }

    let waitSeconds = 0;

    if (order.paymentMethodUpdateCount <= 3) {
      waitSeconds = getPaymentMethodCooldownSeconds(
        order.updatedAt,
        order.paymentMethodUpdateCount,
      );
    }

    return {
      order: {
        id: order.id,
        userId: order.userId,
        orderId: order.orderId,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        totalPrice: order.totalPrice,
        paymentMethodUpdateCount: order.paymentMethodUpdateCount,
        waitSeconds,
        orderType: order.orderType,
        deliveryAddress: order.deliveryAddress,
        deliveryPhone: order.deliveryPhone,
        deliveryNotes: order.deliveryNotes,
        deliveryLatitude: order.deliveryLatitude,
        deliveryLongitude: order.deliveryLongitude,
        deliveryDistance: order.deliveryDistance,
        deliveryProofUrl: order.deliveryProofUrl,
        deliveredAt: order.deliveredAt,
        firstPurchaseDiscount: order.firstPurchaseDiscount,
        discountPercent: order.discountPercent,
        discountAmount: order.discountAmount,
        uniqueCode: order.uniqueCode,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      },
      user: order.user,
      items: order.items.map((item) => ({
        ...item,
        productRating: item.productRating?.[0] ?? null,
      })),
      payment: order.payment,
      histories: order.histories.map((history) => {
        if (history.createdBy === DEFAULT_USER_SYSTEM) {
          return { ...history, createdBy: 'System' };
        }
        if (history.createdBy === user.sub) {
          return {
            ...history,
            createdBy: user.role === RoleUser.ADMIN ? 'Admin' : 'Kamu',
          };
        }
        return { ...history, createdBy: 'Admin' };
      }),
    };
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.RETRIEVE, ORDER_MESSAGE.FAILURE.RETRIEVE)
  async getItemsOrderById(user: JwtPayload, id: string) {
    getOrderByIdSchema.parse({ id });

    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          select: {
            id: true,
            quantity: true,
            subtotal: true,
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                discountPercentage: true,
                minQuantityForDiscount: true,
                bulkDiscountPrice: true,
                imageUrl: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    if (order.userId !== user.sub && user.role !== RoleUser.ADMIN) {
      throw new Error('Unauthorized access to this order.');
    }

    return order;
  }

  @HandleErrors(
    ORDER_MESSAGE.SUCCESS.RETRIEVE,
    ORDER_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAllOrdersByUserId(
    userId: string,
    query: {
      page?: number;
      limit?: number;
      sortField?: string;
      sortOrder?: 'asc' | 'desc';
      status?: OrderStatus;
    },
  ) {
    const {
      page = 1,
      limit = 10,
      sortField = 'updatedAt',
      sortOrder = 'desc',
      status = OrderStatus.PENDING,
    } = query;

    const expiredCutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);

    let whereCondition: any = { userId };

    if (status === OrderStatus.CANCELLED) {
      whereCondition = {
        userId,
        OR: [
          { orderStatus: OrderStatus.CANCELLED },
          {
            orderStatus: OrderStatus.PENDING,
            paymentStatus: PaymentStatus.UNPAID,
            createdAt: { lte: expiredCutoff },
          },
        ],
      };
    } else if (status === OrderStatus.PENDING) {
      whereCondition = {
        userId,
        orderStatus: OrderStatus.PENDING,
        OR: [
          { paymentStatus: { not: PaymentStatus.UNPAID } },
          { createdAt: { gt: expiredCutoff } },
        ],
      };
    } else if (status === OrderStatus.SHIPPED) {
      // Tab "Dikirim" mewakili semua pesanan yang sedang dalam perjalanan/siap diambil:
      // delivery (ON_DELIVERY) maupun pickup (READY_FOR_PICKUP), plus SHIPPED legacy.
      whereCondition = {
        userId,
        orderStatus: {
          in: [
            OrderStatus.SHIPPED,
            OrderStatus.ON_DELIVERY,
            OrderStatus.READY_FOR_PICKUP,
          ],
        },
      };
    } else if (status === OrderStatus.COMPLETED) {
      // Tab "Selesai" mencakup pesanan delivery yang sudah DELIVERED dan pickup/POS yang COMPLETED.
      whereCondition = {
        userId,
        orderStatus: { in: [OrderStatus.COMPLETED, OrderStatus.DELIVERED] },
      };
    } else {
      whereCondition = {
        userId,
        orderStatus: status,
      };
    }

    const totalItems = await this.prisma.order.count({ where: whereCondition });

    const orders = await this.prisma.order.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { [sortField]: sortOrder },
      where: whereCondition,
      include: {
        items: {
          include: {
            productRating: {
              where: { userId },
              select: {
                id: true,
                rating: true,
                comment: true,
                isPublic: true,
                pointsAwarded: true,
                editCount: true,
              },
            },
          },
        },
      },
    });

    const allOrders = await this.prisma.order.findMany({
      where: { userId },
      select: {
        orderStatus: true,
        paymentStatus: true,
        createdAt: true,
      },
    });

    const statusCounts: Record<OrderStatus, number> = {
      [OrderStatus.PENDING]: 0,
      [OrderStatus.PAID]: 0,
      [OrderStatus.PROCESSING]: 0,
      [OrderStatus.READY_FOR_PICKUP]: 0,
      [OrderStatus.SHIPPED]: 0,
      [OrderStatus.ON_DELIVERY]: 0,
      [OrderStatus.DELIVERED]: 0,
      [OrderStatus.COMPLETED]: 0,
      [OrderStatus.CANCELLED]: 0,
    };

    allOrders.forEach((order) => {
      if (isOrderExpired(order)) {
        statusCounts[OrderStatus.CANCELLED]++;
      } else if (
        order.orderStatus === OrderStatus.ON_DELIVERY ||
        order.orderStatus === OrderStatus.READY_FOR_PICKUP
      ) {
        // Dikelompokkan ke tab "Dikirim" agar badge cocok dengan filternya.
        statusCounts[OrderStatus.SHIPPED]++;
      } else if (order.orderStatus === OrderStatus.DELIVERED) {
        // Dikelompokkan ke tab "Selesai".
        statusCounts[OrderStatus.COMPLETED]++;
      } else {
        statusCounts[order.orderStatus]++;
      }
    });

    const totalPages = Math.ceil(totalItems / limit);

    const ordersWithFlags = orders.map((order) => ({
      ...order,
      isExpired: isOrderExpired(order),
      items: order.items.map((item) => ({
        ...item,
        productRating: item.productRating?.[0] || null,
      })),
    }));

    return {
      orders: ordersWithFlags,
      statusCounts,
      meta: {
        page,
        limit,
        totalPages,
        totalItems,
      },
    };
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.CREATE, ORDER_MESSAGE.FAILURE.CREATE)
  async createOrder(
    userId: string,
    body: {
      paymentMethod: PaymentMethod;
      note?: string;
      orderType?: string;
      deliveryAddress?: string;
      deliveryPhone?: string;
      deliveryNotes?: string;
      deliveryLatitude?: number;
      deliveryLongitude?: number;
      items?: {
        productId: string;
        quantity: number;
      }[];
      pointsToRedeem?: number;
    },
  ) {
    const pointsToRedeem = Math.max(0, Math.floor(Number(body.pointsToRedeem ?? 0)));
    const data = {
      ...body,
      userId,
      orderType: body.orderType || 'PICKUP',
    };

    createOrderSchema.parse(data);

    let orderItems: any[];
    let totalPrice: number;

    let stockDeductions: { productId: string; quantity: number }[] = [];

    if (data.items && data.items.length > 0) {
      const productIds = data.items.map((item) => item.productId);
      const products = await this.prisma.product.findMany({
        where: { id: { in: productIds } },
      });

      if (products.length !== data.items.length) {
        throw new Error('Some products not found');
      }

      const itemInputs = data.items.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) throw new Error('Product not found');
        return {
          quantity: item.quantity,
          product: product,
        };
      });

      this.validateStockAvailability(itemInputs);

      totalPrice = calculateTotalPrice(itemInputs);

      orderItems = itemInputs.map((input) => {
        const { product, quantity } = input;
        const priceType =
          quantity < (product.minQuantityForDiscount || 0)
            ? 'REGULAR'
            : 'WHOLESALE';

        return {
          product: { connect: { id: product.id } },
          quantity,
          subtotal: product.price * quantity,
          actualSubtotal: calculateSubtotalPrice(input),
          productName: product.name,
          priceAtOrder: product.price,
          actualPriceAtOrder: calculateUnitPrice(input),
          priceType,
          productImageUrl: product.imageUrl,
          latestPurchasePrice: product.purchasePrice,
        };
      });

      stockDeductions = itemInputs.map((input) => ({
        productId: input.product.id,
        quantity: input.quantity,
      }));
    } else {
      const cartItems = await this.prisma.cartItem.findMany({
        where: { userId: data.userId },
        include: { product: true },
      });

      if (cartItems.length === 0) {
        throw new Error('Cart is empty');
      }

      const itemInputs = cartItems.map((item) => ({
        quantity: item.quantity,
        priceType: item.priceType,
        product: item.product,
      }));

      this.validateStockAvailability(itemInputs);

      totalPrice = calculateTotalPrice(itemInputs);

      orderItems = itemInputs.map((input) => ({
        product: { connect: { id: input.product.id } },
        quantity: input.quantity,
        subtotal: input.product.price * input.quantity,
        actualSubtotal: calculateSubtotalPrice(input),
        productName: input.product.name,
        priceAtOrder: input.product.price,
        actualPriceAtOrder: calculateUnitPrice(input),
        priceType: input.priceType || 'REGULAR',
        productImageUrl: input.product.imageUrl,
        latestPurchasePrice: input.product.purchasePrice,
      }));

      stockDeductions = itemInputs.map((input) => ({
        productId: input.product.id,
        quantity: input.quantity,
      }));

      await this.prisma.cartItem.deleteMany({
        where: { userId: data.userId },
      });
    }

    // Check first purchase discount eligibility
    let firstPurchaseDiscount = false;
    let discountPercent = 0;
    let discountAmount = 0;

    const firstPurchaseResult =
      await this.checkFirstPurchaseDiscount(data.userId);
    // checkFirstPurchaseDiscount() is wrapped by @HandleErrors, so actual data is in .data
    const firstPurchaseCheck = (firstPurchaseResult as any).data ?? firstPurchaseResult;
    if (firstPurchaseCheck.eligible && firstPurchaseCheck.discountPercent > 0) {
      firstPurchaseDiscount = true;
      discountPercent = firstPurchaseCheck.discountPercent;
      discountAmount = Math.round(totalPrice * (discountPercent / 100));
      totalPrice = totalPrice - discountAmount;
    }

    // Validate delivery eligibility
    let deliveryDistance: number | undefined;
    if (data.orderType === 'DELIVERY') {
      if (
        !data.deliveryAddress ||
        !data.deliveryPhone ||
        data.deliveryLatitude == null ||
        data.deliveryLongitude == null
      ) {
        throw new Error(ORDER_MESSAGE.DELIVERY.MISSING_FIELDS);
      }

      const storeSettingsResult =
        await this.storeSettingsService.getStoreSettings();
      // getStoreSettings() is wrapped by @HandleErrors, so actual data is in .data
      const storeSettings = (storeSettingsResult as any).data ?? storeSettingsResult;

      deliveryDistance = calculateEuclideanDistance(
        storeSettings.storeLatitude,
        storeSettings.storeLongitude,
        data.deliveryLatitude,
        data.deliveryLongitude,
      );

      if (deliveryDistance > storeSettings.maxDeliveryRadius) {
        throw new Error(
          ORDER_MESSAGE.DELIVERY.DISTANCE_EXCEEDED.replace(
            '{maxRadius}',
            String(storeSettings.maxDeliveryRadius),
          ),
        );
      }

      if (totalPrice < storeSettings.minPurchaseDelivery) {
        throw new Error(
          ORDER_MESSAGE.DELIVERY.MIN_PURCHASE_NOT_MET.replace(
            '{minPurchase}',
            String(storeSettings.minPurchaseDelivery),
          ),
        );
      }
    }

    let effectivePointsRedeemed = 0;
    if (pointsToRedeem > 0) {
      const user = await this.prisma.user.findUnique({
        where: { id: data.userId },
        select: { points: true },
      });
      const userPoints = user?.points ?? 0;
      const maxRedeemable = Math.floor(totalPrice * 0.5);
      effectivePointsRedeemed = Math.min(pointsToRedeem, userPoints, maxRedeemable);
      if (effectivePointsRedeemed > 0) {
        totalPrice = totalPrice - effectivePointsRedeemed;
      }
    }

    return this.createOrderRecord(
      data,
      orderItems,
      totalPrice,
      deliveryDistance,
      firstPurchaseDiscount,
      discountPercent,
      discountAmount,
      stockDeductions,
      effectivePointsRedeemed,
    );
  }

  private async generateDailyUniqueCode(tx: any, totalPrice: number): Promise<number> {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // Ambil semua kode yang sudah dipakai hari ini
    const usedOrders = await tx.order.findMany({
      where: {
        createdAt: { gte: todayStart, lte: todayEnd },
        paymentMethod: { in: [PaymentMethod.BANK_TRANSFER, PaymentMethod.QRIS] },
        uniqueCode: { gt: 0 },
      },
      select: { uniqueCode: true, totalPrice: true },
    });

    // Kumpulkan nominal final yang sudah terpakai hari ini. totalPrice tersimpan
    // SUDAH termasuk kode unik (base + kode), jadi dipakai apa adanya via Number().
    // (Bug lama: menambah o.uniqueCode lagi DAN tipe Decimal yang ter-string membuat
    //  perbandingan tak pernah cocok, sehingga dua order ber-total sama bisa
    //  memperoleh kode & nominal bayar identik.)
    const usedCombinations = new Set(
      usedOrders.map((o: { uniqueCode: number; totalPrice: unknown }) =>
        `${Number(o.totalPrice)}`,
      ),
    );

    // Cari kode 1–999 yang tidak menyebabkan bentrok
    for (let code = 1; code <= 999; code++) {
      if (!usedCombinations.has(`${totalPrice + code}`)) {
        return code;
      }
    }

    // Fallback: tidak ada kode tersisa hari ini untuk nominal ini
    throw new Error('Tidak ada kode unik tersedia untuk nominal ini hari ini. Coba lagi besok.');
  }

  private validateStockAvailability(
    itemInputs: { quantity: number; product: { name: string; stock: number } }[],
  ) {
    for (const input of itemInputs) {
      if (input.product.stock <= 0) {
        throw new Error(
          ORDER_MESSAGE.STOCK.OUT_OF_STOCK.replace(
            '{productName}',
            input.product.name,
          ),
        );
      }
      if (input.product.stock < input.quantity) {
        throw new Error(
          ORDER_MESSAGE.STOCK.INSUFFICIENT.replace(
            '{productName}',
            input.product.name,
          )
            .replace('{available}', String(input.product.stock))
            .replace('{requested}', String(input.quantity)),
        );
      }
    }
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.CREATE, ORDER_MESSAGE.FAILURE.CREATE)
  async createOrderByAdmin(
    userId: string,
    body: {
      items: {
        productId: string;
        quantity: number;
      }[];
      amountPaid: number;
    },
  ) {
    const data = {
      ...body,
      userId,
    };

    createOrderSchema.parse(data);

    if (data.items && data.items.length > 0) {
      const productIds = data.items.map((item) => item.productId);
      const products = await this.prisma.product.findMany({
        where: { id: { in: productIds } },
      });

      if (products.length !== data.items.length) {
        throw new Error('Some products not found');
      }

      const itemInputs = data.items.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) throw new Error('Product not found');
        return {
          quantity: item.quantity,
          product: product,
        };
      });

      this.validateStockAvailability(itemInputs);

      const totalPrice = calculateTotalPrice(itemInputs);

      const orderItems = itemInputs.map((input) => {
        const { product, quantity } = input;
        const priceType =
          quantity < (product.minQuantityForDiscount || 0)
            ? 'REGULAR'
            : 'WHOLESALE';

        return {
          product: { connect: { id: product.id } },
          quantity,
          subtotal: product.price * quantity,
          actualSubtotal: calculateSubtotalPrice(input),
          productName: product.name,
          priceAtOrder: product.price,
          actualPriceAtOrder: calculateUnitPrice(input),
          priceType,
          productImageUrl: product.imageUrl,
        };
      });

      const stockDeductions = itemInputs.map((input) => ({
        productId: input.product.id,
        quantity: input.quantity,
      }));

      return this.createOrderByAdminRecord(
        data,
        orderItems,
        totalPrice,
        stockDeductions,
      );
    } else {
      throw new Error('No items provided for order creation');
    }
  }

  private async createOrderRecord(
    data: any,
    orderItems: any[],
    totalPrice: number,
    deliveryDistance?: number,
    firstPurchaseDiscount = false,
    discountPercent = 0,
    discountAmount = 0,
    stockDeductions: { productId: string; quantity: number }[] = [],
    pointsRedeemed = 0,
  ) {
    if (data.paymentMethod === PaymentMethod.POS) {
      throw new Error('POS payment method is only available for in-store transactions. Please choose Bank Transfer or QRIS.');
    }

    const orderType =
      data.orderType === 'DELIVERY' ? OrderType.DELIVERY : OrderType.PICKUP;

    const newOrder = await this.prisma.$transaction(async (tx) => {
      for (const deduction of stockDeductions) {
        const result = await tx.product.updateMany({
          where: {
            id: deduction.productId,
            stock: { gte: deduction.quantity },
          },
          data: { stock: { decrement: deduction.quantity } },
        });

        if (result.count === 0) {
          const product = await tx.product.findUnique({
            where: { id: deduction.productId },
            select: { name: true, stock: true },
          });
          throw new Error(
            ORDER_MESSAGE.STOCK.INSUFFICIENT.replace(
              '{productName}',
              product?.name ?? 'Unknown',
            )
              .replace('{available}', String(product?.stock ?? 0))
              .replace('{requested}', String(deduction.quantity)),
          );
        }
      }

      const uniqueCode = await this.generateDailyUniqueCode(tx, totalPrice);
      const totalPriceWithCode = totalPrice + uniqueCode;

      const createdOrder = await tx.order.create({
        data: {
          userId: data.userId,
          orderStatus: OrderStatus.PENDING,
          paymentStatus: PaymentStatus.UNPAID,
          paymentMethod: data.paymentMethod,
          totalPrice: totalPriceWithCode,
          uniqueCode,
          orderId: generateId('ORD'),
          note: data.note,
          orderType,
          firstPurchaseDiscount,
          discountPercent: firstPurchaseDiscount ? discountPercent : null,
          discountAmount: firstPurchaseDiscount ? discountAmount : null,
          pointsRedeemed,
          ...(orderType === OrderType.DELIVERY && {
            deliveryAddress: data.deliveryAddress,
            deliveryPhone: data.deliveryPhone,
            deliveryNotes: data.deliveryNotes,
            deliveryLatitude: data.deliveryLatitude,
            deliveryLongitude: data.deliveryLongitude,
            deliveryDistance,
          }),
          items: { create: orderItems },
          histories: {
            create: { status: OrderStatus.PENDING, createdBy: data.userId },
          },
          payment: {
            create: { paymentStatus: PaymentStatus.UNPAID },
          },
          createdBy: data.userId,
          updatedBy: data.userId,
        },
        include: {
          items: true,
          histories: true,
          payment: true,
        },
      });

      if (pointsRedeemed > 0) {
        const user = await tx.user.findUnique({
          where: { id: data.userId },
          select: { points: true },
        });
        if (!user || user.points < pointsRedeemed) {
          throw new Error('Saldo poin tidak mencukupi');
        }
        await tx.user.update({
          where: { id: data.userId },
          data: { points: { decrement: pointsRedeemed } },
        });
        await tx.pointTransaction.create({
          data: {
            userId: data.userId,
            orderId: createdOrder.id,
            amount: -pointsRedeemed,
            type: 'REDEEM_ORDER',
            description: `Digunakan saat checkout order ${createdOrder.orderId}`,
          },
        });
      }

      return createdOrder;
    }, {
      timeout: 15000,
      maxWait: 5000,
    });

    return {
      id: newOrder.id,
      orderStatus: newOrder.orderStatus,
      paymentStatus: newOrder.paymentStatus,
      paymentMethod: newOrder.paymentMethod,
      totalPrice: newOrder.totalPrice,
      orderId: newOrder.orderId,
      orderType: newOrder.orderType,
      firstPurchaseDiscount: newOrder.firstPurchaseDiscount,
      discountPercent: newOrder.discountPercent,
      discountAmount: newOrder.discountAmount,
      items: newOrder.items,
      createdAt: newOrder.createdAt,
      updatedAt: newOrder.updatedAt,
    };
  }

  private async createOrderByAdminRecord(
    data: any,
    orderItems: any[],
    totalPrice: number,
    stockDeductions: { productId: string; quantity: number }[] = [],
  ) {
    const newOrder = await this.prisma.$transaction(async (tx) => {
      for (const deduction of stockDeductions) {
        const result = await tx.product.updateMany({
          where: {
            id: deduction.productId,
            stock: { gte: deduction.quantity },
          },
          data: { stock: { decrement: deduction.quantity } },
        });

        if (result.count === 0) {
          const product = await tx.product.findUnique({
            where: { id: deduction.productId },
            select: { name: true, stock: true },
          });
          throw new Error(
            ORDER_MESSAGE.STOCK.INSUFFICIENT.replace(
              '{productName}',
              product?.name ?? 'Unknown',
            )
              .replace('{available}', String(product?.stock ?? 0))
              .replace('{requested}', String(deduction.quantity)),
          );
        }
      }

      return tx.order.create({
        data: {
          userId: data.userId,
          orderStatus: OrderStatus.COMPLETED,
          paymentStatus: PaymentStatus.CONFIRMED,
          paymentMethod: PaymentMethod.POS,
          totalPrice,
          orderId: generateId('ADM'),
          note: null,
          amountPaid: data.amountPaid,
          items: { create: orderItems },
          histories: {
            create: { status: OrderStatus.COMPLETED, createdBy: data.userId },
          },
          payment: {
            create: { paymentStatus: PaymentStatus.CONFIRMED },
          },
        },
        include: {
          items: true,
          histories: true,
          payment: true,
        },
      });
    }, {
      timeout: 15000,
      maxWait: 5000,
    });

    return {
      id: newOrder.id,
      orderStatus: newOrder.orderStatus,
      paymentStatus: newOrder.paymentStatus,
      paymentMethod: newOrder.paymentMethod,
      totalPrice: newOrder.totalPrice,
      orderId: newOrder.orderId,
      items: newOrder.items,
      createdAt: newOrder.createdAt,
      updatedAt: newOrder.updatedAt,
    };
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.UPDATE, ORDER_MESSAGE.FAILURE.UPDATE)
  async preShippingCheckOrder(userId: string, id: string) {
    updateOrderSchema.parse({ id });

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: {
        orderStatus: OrderStatus.SHIPPED,
        histories: {
          create: {
            status: OrderStatus.SHIPPED,
            createdBy: userId,
          },
        },
      },
      include: {
        histories: true,
      },
    });

    return updatedOrder;
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.UPDATE, ORDER_MESSAGE.FAILURE.UPDATE)
  async updatePaymentMethod(
    userId: string,
    id: string,
    body: { paymentMethod: PaymentMethod },
  ) {
    updateOrderSchema.parse({ id });

    const order = await this.prisma.order.findUnique({
      where: { id },
      select: {
        userId: true,
        updatedAt: true,
        paymentMethodUpdateCount: true,
        paymentMethod: true,
      },
    });

    if (!order) throw new Error('Order not found');

    if (order.userId !== userId) {
      throw new Error('Unauthorized access to this order');
    }

    const now = new Date();

    if (body.paymentMethod === PaymentMethod.POS) {
      throw new Error('POS payment method is only available for in-store transactions.');
    }

    if (order.paymentMethod === body.paymentMethod) {
      throw new Error('Payment method is the same as current');
    }

    if (order.paymentMethodUpdateCount >= 3) {
      throw new Error('Maximum payment method updates reached (3 times)');
    }

    if (order.paymentMethodUpdateCount > 0) {
      const cooldownMs = 5 * 60 * 1000;
      const diffMs = now.getTime() - order.updatedAt.getTime();

      if (diffMs < cooldownMs) {
        const remainingMs = cooldownMs - diffMs;
        const formattedTime = formatRemainingTime(remainingMs);
        throw new Error(
          `You can update your payment method again in ${formattedTime}.`,
        );
      }
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: {
        paymentMethod: body.paymentMethod,
        updatedAt: now,
        paymentMethodUpdateCount: order.paymentMethodUpdateCount + 1,
      },
    });

    return updatedOrder;
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.UPDATE, ORDER_MESSAGE.FAILURE.UPDATE)
  async markAsDoneOrder(userId: string, id: string) {
    updateOrderSchema.parse({ id });

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: {
        orderStatus: OrderStatus.COMPLETED,
        histories: {
          create: {
            status: OrderStatus.COMPLETED,
            createdBy: userId,
          },
        },
      },
      include: {
        histories: true,
      },
    });

    return updatedOrder;
  }

  @HandleErrors(
    ORDER_MESSAGE.SUCCESS.VALIDATE_DELIVERY,
    ORDER_MESSAGE.FAILURE.VALIDATE_DELIVERY,
  )
  async validateDeliveryEligibility(body: {
    latitude: number;
    longitude: number;
    totalPrice: number;
  }) {
    const storeSettingsResult =
      await this.storeSettingsService.getStoreSettings();
    // getStoreSettings() is wrapped by @HandleErrors, so actual data is in .data
    const storeSettings = (storeSettingsResult as any).data ?? storeSettingsResult;

    const distance = calculateEuclideanDistance(
      storeSettings.storeLatitude,
      storeSettings.storeLongitude,
      body.latitude,
      body.longitude,
    );

    const withinRadius = distance <= storeSettings.maxDeliveryRadius;
    const meetMinPurchase = body.totalPrice >= storeSettings.minPurchaseDelivery;

    let reason: string | undefined;
    if (!withinRadius) {
      reason = ORDER_MESSAGE.DELIVERY.DISTANCE_EXCEEDED.replace(
        '{maxRadius}',
        String(storeSettings.maxDeliveryRadius),
      );
    } else if (!meetMinPurchase) {
      reason = ORDER_MESSAGE.DELIVERY.MIN_PURCHASE_NOT_MET.replace(
        '{minPurchase}',
        String(storeSettings.minPurchaseDelivery),
      );
    }

    return {
      eligible: withinRadius && meetMinPurchase,
      distance,
      maxRadius: storeSettings.maxDeliveryRadius,
      minPurchase: storeSettings.minPurchaseDelivery,
      reason,
    };
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.UPDATE, ORDER_MESSAGE.FAILURE.UPDATE)
  async markAsProcessing(userId: string, id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    if (order.orderStatus !== OrderStatus.PAID) {
      throw new Error('Order must be PAID before processing');
    }

    return this.prisma.order.update({
      where: { id },
      data: {
        orderStatus: OrderStatus.PROCESSING,
        updatedBy: userId,
        histories: {
          create: { status: OrderStatus.PROCESSING, createdBy: userId },
        },
      },
      include: { histories: true },
    });
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.UPDATE, ORDER_MESSAGE.FAILURE.UPDATE)
  async markAsReadyForPickup(userId: string, id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    if (order.orderStatus !== OrderStatus.PROCESSING) {
      throw new Error('Order must be PROCESSING before ready for pickup');
    }
    if (order.orderType !== OrderType.PICKUP) {
      throw new Error('Only PICKUP orders can be marked as ready for pickup');
    }

    return this.prisma.order.update({
      where: { id },
      data: {
        orderStatus: OrderStatus.READY_FOR_PICKUP,
        updatedBy: userId,
        histories: {
          create: {
            status: OrderStatus.READY_FOR_PICKUP,
            createdBy: userId,
          },
        },
      },
      include: { histories: true },
    });
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.UPDATE, ORDER_MESSAGE.FAILURE.UPDATE)
  async markAsOnDelivery(userId: string, id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    if (order.orderStatus !== OrderStatus.PROCESSING) {
      throw new Error('Order must be PROCESSING before on delivery');
    }
    if (order.orderType !== OrderType.DELIVERY) {
      throw new Error('Only DELIVERY orders can be marked as on delivery');
    }

    return this.prisma.order.update({
      where: { id },
      data: {
        orderStatus: OrderStatus.ON_DELIVERY,
        updatedBy: userId,
        histories: {
          create: { status: OrderStatus.ON_DELIVERY, createdBy: userId },
        },
      },
      include: { histories: true },
    });
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.UPDATE, ORDER_MESSAGE.FAILURE.UPDATE)
  async markAsDelivered(
    userId: string,
    id: string,
    file?: Express.Multer.File,
  ) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    if (order.orderStatus !== OrderStatus.ON_DELIVERY) {
      throw new Error('Order must be ON_DELIVERY before marking as delivered');
    }

    if (!file) {
      throw new Error('Delivery proof photo is required');
    }

    const uploadResult = await this.cloudinaryService.uploadImage(file);
    const deliveryProofUrl = uploadResult.secure_url;

    return this.prisma.order.update({
      where: { id },
      data: {
        orderStatus: OrderStatus.DELIVERED,
        updatedBy: userId,
        deliveredAt: new Date(),
        ...(deliveryProofUrl && { deliveryProofUrl }),
        histories: {
          create: { status: OrderStatus.DELIVERED, createdBy: userId },
        },
      },
      include: { histories: true },
    });
  }

  @HandleErrors(ORDER_MESSAGE.SUCCESS.CANCEL, ORDER_MESSAGE.FAILURE.CANCEL)
  async cancelOrder(
    userId: string,
    orderId: string,
    isAdmin: boolean = false,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    if (!isAdmin && order.userId !== userId) {
      throw new HttpException(
        { status: 'failure', message: 'Unauthorized access to this order.' },
        HttpStatus.FORBIDDEN,
      );
    }

    // Customer & Admin: hanya bisa cancel saat UNPAID (belum bayar)
    // Karena tidak ada mekanisme refund di sistem ini
    const canCancel =
      order.paymentStatus === PaymentStatus.UNPAID &&
      order.orderStatus !== OrderStatus.CANCELLED;

    if (!canCancel) {
      throw new HttpException(
        {
          status: 'failure',
          message: order.orderStatus === OrderStatus.CANCELLED
            ? 'Order is already cancelled.'
            : 'Order can only be cancelled when payment is still unpaid. Paid orders cannot be cancelled.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    return await this.prisma.$transaction(async (tx) => {
      // Restore product stock
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }

      // Cancel the order
      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          orderStatus: OrderStatus.CANCELLED,
          paymentStatus: PaymentStatus.CANCELLED,
          updatedBy: userId,
          histories: {
            create: {
              status: OrderStatus.CANCELLED,
              createdBy: userId,
              notes: isAdmin
                ? 'Cancelled by admin'
                : 'Cancelled by customer',
            },
          },
        },
        include: { histories: true },
      });

      return updatedOrder;
    }, {
      // Restock per item + update order: hindari timeout default 5 dtk via pooler.
      timeout: 15000,
      maxWait: 5000,
    });
  }

  async rejectExpiredPendingOrders(cutoffDate: Date): Promise<number> {
    const expiredOrders = await this.prisma.order.findMany({
      where: {
        paymentStatus: PaymentStatus.UNPAID,
        orderStatus: { not: OrderStatus.CANCELLED },
        createdAt: { lte: cutoffDate },
      },
      include: { items: true },
    });

    await Promise.all(
      expiredOrders.map((order) =>
        this.prisma.$transaction(async (tx) => {
          // Restore product stock for each item
          for (const item of order.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }

          // Cancel the order
          await tx.order.update({
            where: { id: order.id },
            data: {
              orderStatus: OrderStatus.CANCELLED,
              paymentStatus: PaymentStatus.CANCELLED,
              updatedBy: DEFAULT_USER_SYSTEM,
              histories: {
                create: {
                  status: OrderStatus.CANCELLED,
                  createdBy: DEFAULT_USER_SYSTEM,
                  notes: 'Auto-cancelled: payment expired',
                },
              },
            },
          });
        }, {
          // Restock per item + update order: hindari timeout default 5 dtk.
          timeout: 15000,
          maxWait: 5000,
        }),
      ),
    );

    return expiredOrders.length;
  }
}

const isOrderExpired = (order: {
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: Date;
}) =>
  order.orderStatus === OrderStatus.PENDING &&
  order.paymentStatus === PaymentStatus.UNPAID &&
  new Date(order.createdAt).getTime() <= Date.now() - 24 * 60 * 60 * 1000;
