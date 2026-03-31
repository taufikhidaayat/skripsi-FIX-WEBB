import { Module } from '@nestjs/common';
import { BrandController } from './brand.controller';
import { BrandService } from './brand.service';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { CloudinaryModule } from '../common/cloudinary/cloudinary.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule, CloudinaryModule],
  controllers: [BrandController],
  providers: [BrandService, CloudinaryService],
})
export class BrandModule {}
