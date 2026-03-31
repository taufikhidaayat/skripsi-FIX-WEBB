import { Module } from '@nestjs/common';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { CloudinaryModule } from '../common/cloudinary/cloudinary.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule, CloudinaryModule],
  controllers: [PaymentController],
  providers: [PaymentService, CloudinaryService],
})
export class PaymentModule {}
