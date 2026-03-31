import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { WinstonLoggerService } from '../common/logger/logger.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  providers: [CategoryService, WinstonLoggerService],
  controllers: [CategoryController],
  imports: [AuthModule],
})
export class CategoryModule {}
