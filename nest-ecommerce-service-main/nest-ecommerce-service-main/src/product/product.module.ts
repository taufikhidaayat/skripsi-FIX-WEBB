import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { CloudinaryModule } from '../common/cloudinary/cloudinary.module';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { AuthModule } from '../auth/auth.module';
import { PointModule } from '../point/point.module';

@Module({
  imports: [AuthModule, CloudinaryModule, PointModule],
  providers: [ProductService, CloudinaryService],
  controllers: [ProductController],
})
export class ProductModule {}
