import { Module } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { AuthModule } from '../auth/auth.module';
import { OrderSchedulerService } from './order-scheduler/order-scheduler.service';
import { StoreSettingsModule } from '../store-settings/store-settings.module';
import { CloudinaryModule } from '../common/cloudinary/cloudinary.module';

@Module({
  controllers: [OrderController],
  providers: [OrderService, OrderSchedulerService],
  imports: [AuthModule, StoreSettingsModule, CloudinaryModule],
})
export class OrderModule {}
