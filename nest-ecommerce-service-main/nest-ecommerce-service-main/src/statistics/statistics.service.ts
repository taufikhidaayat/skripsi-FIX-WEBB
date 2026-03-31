import { Injectable } from '@nestjs/common';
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

  private getDateRange(year: string, month?: number): { startDate: Date; endDate: Date } {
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
        orderStatus: OrderStatus.COMPLETED,
      },
    });

    return {
      statistics: {
        totalProducts,
        totalCategories,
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
      WHERE "order_status" = ${OrderStatus.COMPLETED}::"OrderStatus"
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
  ): Promise<{ topSellingProducts: topSellingProductsDto[] }> {
    const { startDate, endDate } = this.getDateRange(year, month);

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
      WHERE o."order_status" = ${OrderStatus.COMPLETED}::"OrderStatus"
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
  ): Promise<{ topCategories: TopCategoryDto[] }> {
    const { startDate, endDate } = this.getDateRange(year, month);

    const rawData = await this.prisma.$queryRaw<TopCategoryDto[]>`
      SELECT 
        c."name" AS category,
        SUM(oi."quantity") AS "totalSales",
        SUM(oi."subtotal") AS "totalRevenue"
      FROM "trx_order_items" oi
      JOIN "mst_products" p ON oi."product_id" = p."id"
      JOIN "mst_categories" c ON p."category_id" = c."id"
      JOIN "trx_orders" o ON oi."order_id" = o."id"
      WHERE o."order_status" = ${OrderStatus.COMPLETED}::"OrderStatus"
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
  ): Promise<{ topPaymentMethods: TopPaymentMethodDto[] }> {
    const { startDate, endDate } = this.getDateRange(year, month);

    const rawData = await this.prisma.$queryRaw<TopPaymentMethodDto[]>`
      SELECT 
        o."payment_method" AS "paymentMethod",
        COUNT(o."id") AS "totalTransactions",
        SUM(oi."subtotal") AS "totalRevenue"
      FROM "trx_orders" o
      JOIN "trx_order_items" oi ON o."id" = oi."order_id"
      WHERE o."order_status" = ${OrderStatus.COMPLETED}::"OrderStatus"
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
  ): Promise<{ topDeliveryOptions: TopDeliveryOptionDto[] }> {
    const { startDate, endDate } = this.getDateRange(year, month);

    const rawData = await this.prisma.$queryRaw<TopDeliveryOptionDto[]>`
      SELECT
        o."order_type" AS "orderType",
        COUNT(o."id") AS "totalTransactions",
        COALESCE(SUM(o."total_price"), 0) AS "totalRevenue"
      FROM "trx_orders" o
      WHERE o."order_status" = ${OrderStatus.COMPLETED}::"OrderStatus"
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
      WHERE "order_status" = ${OrderStatus.COMPLETED}::"OrderStatus"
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
}
