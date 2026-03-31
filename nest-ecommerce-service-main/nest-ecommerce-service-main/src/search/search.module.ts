import { Module } from '@nestjs/common';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { ProductModule } from '../product/product.module';
import { BrandModule } from '../brand/brand.module';
import { CategoryModule } from '../category/category.module';

@Module({
  imports: [ProductModule, BrandModule, CategoryModule],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}
