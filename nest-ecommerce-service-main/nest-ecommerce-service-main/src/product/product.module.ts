import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { CloudinaryModule } from '../common/cloudinary/cloudinary.module';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule, CloudinaryModule],
  providers: [ProductService, CloudinaryService],
  controllers: [ProductController],
})
export class ProductModule {}
