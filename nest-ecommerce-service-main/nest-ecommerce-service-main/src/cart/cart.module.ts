import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  providers: [CartService],
  controllers: [CartController],
  exports: [CartService],
  imports: [AuthModule],
})
export class CartModule {}
