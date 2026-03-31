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

  @Get('top-selling-products')
  async getTopSellingProducts(
    @Query('year') year: string,
    @Query('topCount') topCount: number,
    @Query('month') month: number,
  ) {
    return this.statisticsService.getTopSellingProducts(year, topCount, month);
  }

  @Get('top-categories')
  async getTopCategories(
    @Query('year') year: string,
    @Query('topCount') topCount: number,
    @Query('month') month: number,
  ) {
    return this.statisticsService.getTopCategories(year, topCount, month);
  }

  @Get('top-payment-methods')
  async getTopPaymentMethods(
    @Query('year') year: string,
    @Query('topCount') topCount: number,
    @Query('month') month: number,
  ) {
    return this.statisticsService.getTopPaymentMethods(year, topCount, month);
  }

  @Get('monthly-distributor-payments')
  async getMonthlyDistributorPayments(@Query('year') year: string) {
    return this.statisticsService.getMonthlyDistributorPayments(year);
  }

  @Get('top-delivery-options')
  async getTopDeliveryOptions(
    @Query('year') year: string,
    @Query('topCount') topCount: number,
    @Query('month') month: number,
  ) {
    return this.statisticsService.getTopDeliveryOptions(year, topCount, month);
  }

  @Get('available-years')
  async getAvailableYears() {
    return this.statisticsService.getAvailableYears();
  }
}
