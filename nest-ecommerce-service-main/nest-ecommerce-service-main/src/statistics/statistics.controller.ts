import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';

@ApiTags('Categories')
@Controller('statistics')
@UseGuards(AuthGuard)
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get()
  async getAllStatistics() {
    return this.statisticsService.getDashboardStatistics();
  }

  @Get('monthly-sales')
  async getMonthlySales(@Query('year') year: string) {
    return this.statisticsService.getMonthlySales(year);
  }

  @Get('revenue')
  async getRevenueReport(
    @Query('date') date?: string,
    @Query('month') month?: string,
    @Query('year') year?: string,
    @Query('all') all?: string,
  ) {
    return this.statisticsService.getRevenueReport(date, month, year, all);
  }

  @Get('revenue/detail')
  async getRevenueDetail(
    @Query('date') date?: string,
    @Query('month') month?: string,
    @Query('year') year?: string,
    @Query('all') all?: string,
  ) {
    return this.statisticsService.getRevenueDetail(date, month, year, all);
  }

  @Get('top-selling-products')
  async getTopSellingProducts(
    @Query('year') year: string,
    @Query('topCount') topCount: number,
    @Query('month') month: number,
    @Query('date') date?: string,
  ) {
    return this.statisticsService.getTopSellingProducts(
      year,
      topCount,
      month,
      date,
    );
  }

  @Get('top-categories')
  async getTopCategories(
    @Query('year') year: string,
    @Query('topCount') topCount: number,
    @Query('month') month: number,
    @Query('date') date?: string,
  ) {
    return this.statisticsService.getTopCategories(year, topCount, month, date);
  }

  @Get('top-payment-methods')
  async getTopPaymentMethods(
    @Query('year') year: string,
    @Query('topCount') topCount: number,
    @Query('month') month: number,
    @Query('date') date?: string,
  ) {
    return this.statisticsService.getTopPaymentMethods(
      year,
      topCount,
      month,
      date,
    );
  }

  @Get('monthly-distributor-payments')
  async getMonthlyDistributorPayments(@Query('year') year: string) {
    return this.statisticsService.getMonthlyDistributorPayments(year);
  }

  @Get('distributor-payments-summary')
  async getDistributorPaymentsSummary(
    @Query('date') date?: string,
    @Query('month') month?: string,
    @Query('year') year?: string,
    @Query('all') all?: string,
  ) {
    return this.statisticsService.getDistributorPaymentsSummary(
      date,
      month,
      year,
      all,
    );
  }

  @Get('top-delivery-options')
  async getTopDeliveryOptions(
    @Query('year') year: string,
    @Query('topCount') topCount: number,
    @Query('month') month: number,
    @Query('date') date?: string,
  ) {
    return this.statisticsService.getTopDeliveryOptions(
      year,
      topCount,
      month,
      date,
    );
  }

  @Get('available-years')
  async getAvailableYears() {
    return this.statisticsService.getAvailableYears();
  }

  @Get('product-pairs')
  async getTopProductPairs(@Query('limit') limit?: number) {
    return this.statisticsService.getTopProductPairs(limit ? Number(limit) : 10);
  }
}
