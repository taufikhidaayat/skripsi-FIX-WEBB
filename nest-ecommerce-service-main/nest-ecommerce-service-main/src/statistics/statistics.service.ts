import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { STATISTICS_MESSAGE } from '../common/constants/statistics.constant';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { OrderStatus } from '../common/enum/order-status.enum';
import { RoleUser } from '../common/enum/role-user.enum';
import { PrismaService } from '../common/prisma/prisma.service';
import { MonthlySalesDto } from '../common/dto/statistics/monthly-sales.dto';
import { topSellingProductsDto } from '../common/dto/statistics/top-selling-products.dto';
import { TopCategoryDto } from '../common/dto/statistics/top-categories.dto';
import { TopPaymentMethodDto } from '../common/dto/statistics/top-payment-method.dto';
import { TopDeliveryOptionDto } from '../common/dto/statistics/top-delivery-option.dto';

@Injectable()
export class StatisticsService {
  constructor(private readonly prisma: PrismaService) {}

  // Statuses that count as a finalized/revenue-generating order.
  // DELIVERY orders end at DELIVERED (admin never marks them COMPLETED),
  // so both must be included or delivery sales are excluded from stats.
  private readonly REVENUE_STATUSES = [
    OrderStatus.COMPLETED,
    OrderStatus.DELIVERED,
  ];

  private getDateRange(year: string, month?: number, date?: string): { startDate: Date; endDate: Date } {
    if (date) {
      const startDate = new Date(`${date}T00:00:00`);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      return { startDate, endDate };
    }
    if (!year || year === 'all') {
      return {
        startDate: new Date('2000-01-01'),
        endDate: new Date('2100-01-01'),
      };
    }
    if (!month || Number(month) === 0) {
      return {
        startDate: new Date(`${year}-01-01`),
        endDate: new Date(`${Number(year) + 1}-01-01`),
      };
    }
    const startDate = new Date(`${year}-${String(month).padStart(2, '0')}-01`);
    const endDate = new Date(`${year}-${String(month).padStart(2, '0')}-01`);
    endDate.setMonth(endDate.getMonth() + 1);
    return { startDate, endDate };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getDashboardStatistics() {
    const totalProducts = await this.prisma.product.count();
    const totalCategories = await this.prisma.category.count();
    const totalBrands = await this.prisma.brand.count();

    const totalUsers = await this.prisma.user.count({
      where: {
        role: {
          not: RoleUser.ADMIN,
        },
      },
    });

    const totalOrders = await this.prisma.order.count();

    const totalRevenue = await this.prisma.order.aggregate({
      _sum: {
        totalPrice: true,
      },
      where: {
        orderStatus: { in: this.REVENUE_STATUSES },
      },
    });

    return {
      statistics: {
        totalProducts,
        totalCategories,
        totalBrands,
        totalUsers,
        totalOrders,
        totalRevenue: totalRevenue._sum.totalPrice || 0,
      },
    };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getRevenueReport(
    date?: string,
    month?: string,
    year?: string,
    all?: string,
  ) {
    const isAll = all === 'true' || all === '1';

    if (isAll) {
      const aggregate = await this.prisma.order.aggregate({
        _sum: { totalPrice: true },
        _count: { id: true },
        where: {
          orderStatus: { in: this.REVENUE_STATUSES },
        },
      });

      return {
        revenue: {
          scope: 'all' as const,
          startDate: null,
          endDate: null,
          totalRevenue: Number(aggregate._sum.totalPrice ?? 0),
          totalOrders: aggregate._count.id ?? 0,
        },
      };
    }

    let startDate: Date;
    let endDate: Date;
    let scope: 'day' | 'month' | 'year';

    if (date) {
      startDate = new Date(`${date}T00:00:00`);
      endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      scope = 'day';
    } else if (year && month) {
      const m = Number(month);
      startDate = new Date(Number(year), m - 1, 1);
      endDate = new Date(Number(year), m, 1);
      scope = 'month';
    } else if (year) {
      startDate = new Date(Number(year), 0, 1);
      endDate = new Date(Number(year) + 1, 0, 1);
      scope = 'year';
    } else {
      const now = new Date();
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      scope = 'day';
    }

    const aggregate = await this.prisma.order.aggregate({
      _sum: { totalPrice: true },
      _count: { id: true },
      where: {
        orderStatus: { in: this.REVENUE_STATUSES },
        updatedAt: { gte: startDate, lt: endDate },
      },
    });

    return {
      revenue: {
        scope,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        totalRevenue: Number(aggregate._sum.totalPrice ?? 0),
        totalOrders: aggregate._count.id ?? 0,
      },
    };
  }

  // Rincian transaksi (order revenue-generating) untuk satu periode —
  // dipakai untuk export laporan penjualan/pendapatan ke Excel.
  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getRevenueDetail(
    date?: string,
    month?: string,
    year?: string,
    all?: string,
  ) {
    const isAll = all === 'true' || all === '1';

    const where: Prisma.OrderWhereInput = {
      orderStatus: { in: this.REVENUE_STATUSES },
    };
    let scope: 'day' | 'month' | 'year' | 'all' = 'all';
    let startDate: Date | null = null;
    let endDate: Date | null = null;

    if (!isAll) {
      if (date) {
        startDate = new Date(`${date}T00:00:00`);
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 1);
        scope = 'day';
      } else if (year && month) {
        const m = Number(month);
        startDate = new Date(Number(year), m - 1, 1);
        endDate = new Date(Number(year), m, 1);
        scope = 'month';
      } else if (year) {
        startDate = new Date(Number(year), 0, 1);
        endDate = new Date(Number(year) + 1, 0, 1);
        scope = 'year';
      } else {
        const now = new Date();
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 1);
        scope = 'day';
      }
      where.updatedAt = { gte: startDate, lt: endDate };
    }

    const orders = await this.prisma.order.findMany({
      where,
      orderBy: { updatedAt: 'asc' },
      select: {
        orderId: true,
        updatedAt: true,
        totalPrice: true,
        paymentMethod: true,
        orderStatus: true,
        user: { select: { name: true } },
      },
    });

    const mapped = orders.map((o) => ({
      orderId: o.orderId,
      date: o.updatedAt.toISOString(),
      customerName: o.user?.name ?? null,
      paymentMethod: o.paymentMethod,
      orderStatus: o.orderStatus,
      totalPrice: Number(o.totalPrice),
    }));

    const totalRevenue = mapped.reduce((sum, o) => sum + o.totalPrice, 0);

    return {
      revenueDetail: {
        scope,
        startDate: startDate ? startDate.toISOString() : null,
        endDate: endDate ? endDate.toISOString() : null,
        totalOrders: mapped.length,
        totalRevenue,
        orders: mapped,
      },
    };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getDistributorPaymentsSummary(
    date?: string,
    month?: string,
    year?: string,
    all?: string,
  ) {
    const isAll = all === 'true' || all === '1';

    if (isAll) {
      const aggregate = await this.prisma.distributor.aggregate({
        _sum: { amount: true },
        _count: { id: true },
      });

      return {
        distributorSummary: {
          scope: 'all' as const,
          startDate: null,
          endDate: null,
          totalAmount: Number(aggregate._sum.amount ?? 0),
          totalTransactions: aggregate._count.id ?? 0,
        },
      };
    }

    let startDate: Date;
    let endDate: Date;
    let scope: 'day' | 'month' | 'year';

    if (date) {
      startDate = new Date(`${date}T00:00:00`);
      endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      scope = 'day';
    } else if (year && month) {
      const m = Number(month);
      startDate = new Date(Number(year), m - 1, 1);
      endDate = new Date(Number(year), m, 1);
      scope = 'month';
    } else if (year) {
      startDate = new Date(Number(year), 0, 1);
      endDate = new Date(Number(year) + 1, 0, 1);
      scope = 'year';
    } else {
      const now = new Date();
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      scope = 'day';
    }

    const aggregate = await this.prisma.distributor.aggregate({
      _sum: { amount: true },
      _count: { id: true },
      where: {
        transactionDate: { gte: startDate, lt: endDate },
      },
    });

    return {
      distributorSummary: {
        scope,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        totalAmount: Number(aggregate._sum.amount ?? 0),
        totalTransactions: aggregate._count.id ?? 0,
      },
    };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getMonthlySales(
    year: string,
  ): Promise<{ monthlySales: MonthlySalesDto[] }> {
    const { startDate, endDate } = this.getDateRange(year);

    const rawData = await this.prisma.$queryRaw<MonthlySalesDto[]>`
      SELECT 
        EXTRACT(MONTH FROM "updated_at") AS month,
        COALESCE(SUM("total_price"), 0) AS "totalRevenue",
        COUNT("id") AS "totalOrders"
      FROM "trx_orders"
      WHERE "order_status" IN (${OrderStatus.COMPLETED}::"OrderStatus", ${OrderStatus.DELIVERED}::"OrderStatus")
        AND "updated_at" >= ${startDate}
        AND "updated_at" < ${endDate}
      GROUP BY EXTRACT(MONTH FROM "updated_at")
      ORDER BY month;
    `;

    const monthlySales = Array.from({ length: 12 }, (_, index) => {
      const monthData = rawData.find(
        (item) => Number(item.month) === index + 1,
      );
      return {
        month: index + 1,
        totalRevenue: monthData ? Number(monthData.totalRevenue) : 0,
        totalOrders: monthData ? Number(monthData.totalOrders) : 0,
      };
    });

    return { monthlySales };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getTopSellingProducts(
    year: string,
    topCount: number,
    month: number,
    date?: string,
  ): Promise<{ topSellingProducts: topSellingProductsDto[] }> {
    const { startDate, endDate } = this.getDateRange(year, month, date);

    const rawData = await this.prisma.$queryRaw<topSellingProductsDto[]>`
      SELECT 
        p."name",
        p."image_url" AS "imageUrl",
        p."price",
        SUM(oi."quantity") AS "totalSales",
        SUM(oi."subtotal") AS "totalRevenue"
      FROM "trx_order_items" oi
      JOIN "mst_products" p ON oi."product_id" = p."id"
      JOIN "trx_orders" o ON oi."order_id" = o."id"
      WHERE o."order_status" IN (${OrderStatus.COMPLETED}::"OrderStatus", ${OrderStatus.DELIVERED}::"OrderStatus")
        AND o."updated_at" >= ${startDate}
        AND o."updated_at" < ${endDate}
      GROUP BY p."id"
      ORDER BY "totalSales" DESC
      LIMIT ${topCount};
    `;

    const topSellingProducts = rawData.map(
      (item): topSellingProductsDto => ({
        name: item.name,
        totalSales: Number(item.totalSales),
        totalRevenue: Number(item.totalRevenue),
        imageUrl: item.imageUrl,
        price: Number(item.price),
      }),
    );

    return { topSellingProducts };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getTopCategories(
    year: string,
    topCount: number,
    month: number,
    date?: string,
  ): Promise<{ topCategories: TopCategoryDto[] }> {
    const { startDate, endDate } = this.getDateRange(year, month, date);

    const rawData = await this.prisma.$queryRaw<TopCategoryDto[]>`
      SELECT 
        c."name" AS category,
        SUM(oi."quantity") AS "totalSales",
        SUM(oi."subtotal") AS "totalRevenue"
      FROM "trx_order_items" oi
      JOIN "mst_products" p ON oi."product_id" = p."id"
      JOIN "mst_categories" c ON p."category_id" = c."id"
      JOIN "trx_orders" o ON oi."order_id" = o."id"
      WHERE o."order_status" IN (${OrderStatus.COMPLETED}::"OrderStatus", ${OrderStatus.DELIVERED}::"OrderStatus")
        AND o."updated_at" >= ${startDate}
        AND o."updated_at" < ${endDate}
      GROUP BY c."name"
      ORDER BY "totalSales" DESC
      LIMIT ${topCount};
    `;

    const topCategories = rawData.map(
      (item): TopCategoryDto => ({
        category: item.category,
        totalSales: item.totalSales ? Number(item.totalSales.toString()) : 0,
        totalRevenue: item.totalRevenue
          ? Number(item.totalRevenue.toString())
          : 0,
      }),
    );

    return { topCategories };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getTopPaymentMethods(
    year: string,
    topCount: number,
    month: number,
    date?: string,
  ): Promise<{ topPaymentMethods: TopPaymentMethodDto[] }> {
    const { startDate, endDate } = this.getDateRange(year, month, date);

    const rawData = await this.prisma.$queryRaw<TopPaymentMethodDto[]>`
      SELECT 
        o."payment_method" AS "paymentMethod",
        COUNT(o."id") AS "totalTransactions",
        SUM(oi."subtotal") AS "totalRevenue"
      FROM "trx_orders" o
      JOIN "trx_order_items" oi ON o."id" = oi."order_id"
      WHERE o."order_status" IN (${OrderStatus.COMPLETED}::"OrderStatus", ${OrderStatus.DELIVERED}::"OrderStatus")
        AND o."updated_at" >= ${startDate}
        AND o."updated_at" < ${endDate}
      GROUP BY o."payment_method"
      ORDER BY "totalTransactions" DESC
      LIMIT ${topCount};
    `;

    const topPaymentMethods = rawData.map(
      (item): TopPaymentMethodDto => ({
        paymentMethod: item.paymentMethod,
        totalTransactions: Number(item.totalTransactions),
        totalRevenue: parseFloat(item.totalRevenue.toString()),
      }),
    );

    return { topPaymentMethods };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getMonthlyDistributorPayments(
    year: string,
  ): Promise<{
    monthlyDistributorPayments: {
      month: number;
      totalAmount: number;
      totalTransactions: number;
    }[];
  }> {
    const { startDate, endDate } = this.getDateRange(year);

    const rawData = await this.prisma.$queryRaw<
      { month: number; totalAmount: number; totalTransactions: number }[]
    >`
      SELECT
        EXTRACT(MONTH FROM "transaction_date") AS month,
        COALESCE(SUM("amount"), 0) AS "totalAmount",
        COUNT("id") AS "totalTransactions"
      FROM "trx_distributors"
      WHERE "transaction_date" >= ${startDate}
        AND "transaction_date" < ${endDate}
      GROUP BY EXTRACT(MONTH FROM "transaction_date")
      ORDER BY month;
    `;

    const monthlyDistributorPayments = Array.from(
      { length: 12 },
      (_, index) => {
        const monthData = rawData.find(
          (item) => Number(item.month) === index + 1,
        );
        return {
          month: index + 1,
          totalAmount: monthData ? Number(monthData.totalAmount) : 0,
          totalTransactions: monthData
            ? Number(monthData.totalTransactions)
            : 0,
        };
      },
    );

    return { monthlyDistributorPayments };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getTopDeliveryOptions(
    year: string,
    topCount: number,
    month: number,
    date?: string,
  ): Promise<{ topDeliveryOptions: TopDeliveryOptionDto[] }> {
    const { startDate, endDate } = this.getDateRange(year, month, date);

    const rawData = await this.prisma.$queryRaw<TopDeliveryOptionDto[]>`
      SELECT
        o."order_type" AS "orderType",
        COUNT(o."id") AS "totalTransactions",
        COALESCE(SUM(o."total_price"), 0) AS "totalRevenue"
      FROM "trx_orders" o
      WHERE o."order_status" IN (${OrderStatus.COMPLETED}::"OrderStatus", ${OrderStatus.DELIVERED}::"OrderStatus")
        AND o."updated_at" >= ${startDate}
        AND o."updated_at" < ${endDate}
      GROUP BY o."order_type"
      ORDER BY "totalTransactions" DESC
      LIMIT ${topCount};
    `;

    const topDeliveryOptions = rawData.map(
      (item): TopDeliveryOptionDto => ({
        orderType: item.orderType,
        totalTransactions: Number(item.totalTransactions),
        totalRevenue: parseFloat(item.totalRevenue.toString()),
      }),
    );

    return { topDeliveryOptions };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAvailableYears(): Promise<{ availableYears: number[] }> {
    const orderYears = await this.prisma.$queryRaw<{ year: number }[]>`
      SELECT DISTINCT EXTRACT(YEAR FROM "updated_at") AS year
      FROM "trx_orders"
      WHERE "order_status" IN (${OrderStatus.COMPLETED}::"OrderStatus", ${OrderStatus.DELIVERED}::"OrderStatus")
      ORDER BY year DESC;
    `;

    const distributorYears = await this.prisma.$queryRaw<{ year: number }[]>`
      SELECT DISTINCT EXTRACT(YEAR FROM "transaction_date") AS year
      FROM "trx_distributors"
      ORDER BY year DESC;
    `;

    const allYears = new Set<number>();
    orderYears.forEach((item) => allYears.add(Number(item.year)));
    distributorYears.forEach((item) => allYears.add(Number(item.year)));

    const availableYears = Array.from(allYears).sort((a, b) => b - a);

    return { availableYears };
  }

  @HandleErrors(
    STATISTICS_MESSAGE.SUCCESS.RETRIEVE,
    STATISTICS_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getTopProductPairs(limit = 10): Promise<{ productPairs: ProductPairDto[] }> {
    // Ambil semua order yang punya ≥2 item dengan status revenue
    const orders = await this.prisma.order.findMany({
      where: { orderStatus: { in: this.REVENUE_STATUSES } },
      select: {
        items: {
          select: {
            product: {
              select: {
                id: true,
                name: true,
                imageUrl: true,
              },
            },
          },
        },
      },
    });

    // Hitung frekuensi pasangan produk
    const pairCount = new Map<string, { count: number; productA: { id: string; name: string; imageUrl: string | null }; productB: { id: string; name: string; imageUrl: string | null } }>();

    for (const order of orders) {
      const products = order.items
        .map((item) => item.product)
        .filter(Boolean);

      if (products.length < 2) continue;

      // Generate semua kombinasi unik (A, B) dimana idA < idB
      for (let i = 0; i < products.length; i++) {
        for (let j = i + 1; j < products.length; j++) {
          const [a, b] = [products[i], products[j]].sort((x, y) =>
            x.id.localeCompare(y.id),
          );
          const key = `${a.id}__${b.id}`;
          const existing = pairCount.get(key);
          if (existing) {
            existing.count++;
          } else {
            pairCount.set(key, { count: 1, productA: a, productB: b });
          }
        }
      }
    }

    // Urutkan berdasarkan frekuensi tertinggi, ambil top N
    const productPairs = Array.from(pairCount.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, limit)
      .map((pair) => ({
        productA: pair.productA,
        productB: pair.productB,
        count: pair.count,
      }));

    return { productPairs };
  }
}

type ProductPairDto = {
  productA: { id: string; name: string; imageUrl: string | null };
  productB: { id: string; name: string; imageUrl: string | null };
  count: number;
};
