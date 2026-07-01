import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppService } from './app.service';
import { ProductModule } from './product/product.module';
import { CategoryModule } from './category/category.module';
import { PrismaModule } from './common/prisma/prisma.module';
import { LoggerModule } from './common/logger/logger.module';
import { CloudinaryModule } from './common/cloudinary/cloudinary.module';
import { UploadModule } from './common/upload/upload.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { BrandModule } from './brand/brand.module';
import { OrderModule } from './order/order.module';
import { PaymentModule } from './payment/payment.module';
import { StatisticsModule } from './statistics/statistics.module';
import { MediaModule } from './media/media.module';
import { CartController } from './cart/cart.controller';
import { CartModule } from './cart/cart.module';
import { ScheduleModule } from '@nestjs/schedule';
import { SearchModule } from './search/search.module';
import { EmailModule } from './common/email/email.module';
import { BankAccountService } from './bank-account/bank-account.service';
import { BankAccountModule } from './bank-account/bank-account.module';
import { StoreSettingsModule } from './store-settings/store-settings.module';
import { DistributorModule } from './distributor/distributor.module';
import { ExpenseModule } from './expense/expense.module';
import { AnnouncementModule } from './announcement/announcement.module';
import { ReturnModule } from './return/return.module';
import { PointModule } from './point/point.module';
import { ReviewReportModule } from './review-report/review-report.module';
import { WishlistModule } from './wishlist/wishlist.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 10,
      },
      {
        name: 'medium',
        ttl: 60_000,
        limit: 120,
      },
      {
        name: 'long',
        ttl: 60_000 * 15,
        limit: 1000,
      },
    ]),
    ScheduleModule.forRoot(),
    ProductModule,
    CategoryModule,
    PrismaModule,
    LoggerModule,
    CloudinaryModule,
    EmailModule,
    UploadModule,
    UserModule,
    AuthModule,
    BrandModule,
    OrderModule,
    PaymentModule,
    StatisticsModule,
    MediaModule,
    CartModule,
    SearchModule,
    BankAccountModule,
    StoreSettingsModule,
    DistributorModule,
    ExpenseModule,
    AnnouncementModule,
    ReturnModule,
    PointModule,
    ReviewReportModule,
    WishlistModule,
  ],
  providers: [
    AppService,
    BankAccountService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
  controllers: [CartController],
})
export class AppModule {}
