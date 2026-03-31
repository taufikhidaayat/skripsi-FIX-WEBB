import { Injectable } from '@nestjs/common';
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
      const updatedOrder = await this.prisma.order.update({
        where: { id: order.id },
        data: {
          orderStatus: OrderStatus.CANCELLED,
          paymentStatus: PaymentStatus.CANCELLED,
          updatedBy: DEFAULT_USER_SYSTEM,
          histories: {
            create: {
              status: OrderStatus.CANCELLED,
              createdBy: DEFAULT_USER_SYSTEM,
            },
          },
        },
        include: {
          histories: true,
        },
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
      [OrderStatus.DELIVERY_FAILED]: 0,
      [OrderStatus.COMPLETED]: 0,
      [OrderStatus.CANCELLED]: 0,
    };

    allOrders.forEach((order) => {
      if (isOrderExpired(order)) {
        statusCounts[OrderStatus.CANCELLED]++;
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
    },
  ) {
    const data = {
      ...body,
      userId,
      orderType: body.orderType || 'PICKUP',
    };

    createOrderSchema.parse(data);

    let orderItems: any[];
    let totalPrice: number;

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

      await this.prisma.cartItem.deleteMany({
        where: { userId: data.userId },
      });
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

      const storeSettings =
        await this.storeSettingsService.getStoreSettings();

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

    return this.createOrderRecord(
      data,
      orderItems,
      totalPrice,
      deliveryDistance,
    );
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

      return this.createOrderByAdminRecord(data, orderItems, totalPrice);
    } else {
      throw new Error('No items provided for order creation');
    }
  }

  private async createOrderRecord(
    data: any,
    orderItems: any[],
    totalPrice: number,
    deliveryDistance?: number,
  ) {
    const orderType =
      data.orderType === 'DELIVERY' ? OrderType.DELIVERY : OrderType.PICKUP;

    const newOrder = await this.prisma.order.create({
      data: {
        userId: data.userId,
        orderStatus: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.UNPAID,
        paymentMethod: data.paymentMethod,
        totalPrice,
        orderId: generateId('ORD'),
        note: data.note,
        orderType,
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

    return {
      id: newOrder.id,
      orderStatus: newOrder.orderStatus,
      paymentStatus: newOrder.paymentStatus,
      paymentMethod: newOrder.paymentMethod,
      totalPrice: newOrder.totalPrice,
      orderId: newOrder.orderId,
      orderType: newOrder.orderType,
      items: newOrder.items,
      createdAt: newOrder.createdAt,
      updatedAt: newOrder.updatedAt,
    };
  }

  private async createOrderByAdminRecord(
    data: any,
    orderItems: any[],
    totalPrice: number,
  ) {
    const newOrder = await this.prisma.order.create({
      data: {
        userId: data.userId,
        orderStatus: OrderStatus.COMPLETED,
        paymentStatus: PaymentStatus.CONFIRMED,
        paymentMethod: PaymentMethod.COD,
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
    const storeSettings =
      await this.storeSettingsService.getStoreSettings();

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

  @HandleErrors(ORDER_MESSAGE.SUCCESS.UPDATE, ORDER_MESSAGE.FAILURE.UPDATE)
  async markAsDeliveryFailed(userId: string, id: string, notes?: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    if (order.orderStatus !== OrderStatus.ON_DELIVERY) {
      throw new Error(
        'Order must be ON_DELIVERY before marking as delivery failed',
      );
    }

    return this.prisma.order.update({
      where: { id },
      data: {
        orderStatus: OrderStatus.DELIVERY_FAILED,
        updatedBy: userId,
        histories: {
          create: {
            status: OrderStatus.DELIVERY_FAILED,
            createdBy: userId,
            notes: notes || 'Delivery failed',
          },
        },
      },
      include: { histories: true },
    });
  }

  async rejectExpiredPendingOrders(cutoffDate: Date): Promise<number> {
    const expiredOrders = await this.prisma.order.findMany({
      where: {
        paymentStatus: PaymentStatus.UNPAID,
        createdAt: { lte: cutoffDate },
      },
      select: { id: true },
    });

    await Promise.all(
      expiredOrders.map((order) =>
        this.prisma.order.update({
          where: { id: order.id },
          data: {
            orderStatus: OrderStatus.CANCELLED,
            paymentStatus: PaymentStatus.CANCELLED,
            updatedBy: DEFAULT_USER_SYSTEM,
            histories: {
              create: {
                status: OrderStatus.CANCELLED,
                createdBy: DEFAULT_USER_SYSTEM,
              },
            },
          },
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
