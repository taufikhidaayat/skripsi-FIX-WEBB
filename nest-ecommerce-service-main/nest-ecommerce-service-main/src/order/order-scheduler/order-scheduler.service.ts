import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { OrderService } from '../order.service';

@Injectable()
export class OrderSchedulerService {
  private readonly logger = new Logger(OrderSchedulerService.name);

  constructor(private readonly orderService: OrderService) {}

  @Cron('0 0 * * *')
  async handleRejectExpiredOrders() {
    this.logger.log('⏰ Cron: Rejecting expired pending orders...');

    const cutoffDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const result =
      await this.orderService.rejectExpiredPendingOrders(cutoffDate);

    this.logger.log(`✅ Expired pending orders rejected: ${result} orders`);
  }
}
