import { Module } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { WishlistController } from './wishlist.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  providers: [WishlistService],
  controllers: [WishlistController],
  exports: [WishlistService],
  imports: [AuthModule],
})
export class WishlistModule {}
