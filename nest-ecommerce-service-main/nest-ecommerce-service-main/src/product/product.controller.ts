import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  Delete,
  UseInterceptors,
  UploadedFile,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiExtraModels, ApiParam, ApiTags } from '@nestjs/swagger';
import { ProductService } from './product.service';
import { CreateProductDto } from '../common/dto/product.dto';
import { ProductQueryDto } from '../common/dto/pagination-meta-product.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../auth/auth.guard';
import { OptionalAuthGuard } from '../auth/optional-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorators';
import { RoleUser } from '../common/enum/role-user.enum';
import { RolesGuard } from '../auth/roles.guard';
import { ProductReviewQueryDto } from '../common/dto/pagination-meta-product-review.dto';

@ApiTags('Product')
@ApiExtraModels(ProductQueryDto)
@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        name: { type: 'string' },
        description: { type: 'string', nullable: true },
        price: { type: 'number' },
        stock: { type: 'number', nullable: true },
        categoryId: { type: 'string', nullable: true },
        createdBy: { type: 'string' },
      },
    },
  })
  @UseGuards(AuthGuard)
  async createProduct(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      name: string;
      description?: string;
      price: string;
      stock?: string;
      categoryId?: string;
      createdBy: string;
      unit: string;
      discountPercentage?: string;
      minQuantityForDiscount?: string;
      bulkDiscountPrice?: string;
      bulkDiscountEnabled?: string;
      code: string;
      weight?: string;
      weightUnit?: string;
      purchasePrice?: string;
    },
  ) {
    return this.productService.createProduct(user.sub, body, file);
  }

  @Post(':id/rating')
  @UseGuards(AuthGuard)
  @ApiParam({ name: 'id', type: String, description: 'Product ID' })
  @ApiBody({
    description: 'Rating data',
    schema: {
      type: 'object',
      properties: {
        rating: { type: 'number', minimum: 1, maximum: 5 },
        review: { type: 'string' },
      },
      required: ['rating'],
    },
  })
  async rateProduct(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body()
    body: {
      rating: number;
      review?: string;
      orderItemId?: string;
      reviewId?: string;
      isPublic?: boolean;
    },
  ) {
    return this.productService.rateProduct(
      user.sub,
      id,
      body.orderItemId,
      body,
    );
  }

  @Get('code/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async getProductByCode(@Param('id') id: string) {
    return this.productService.getProductByCode(id);
  }

  @Get('low-stock')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async getLowStockProducts(@Query('threshold') threshold?: string) {
    const t = threshold ? Number(threshold) : 5;
    return this.productService.getLowStockProducts(t);
  }

  @Get('restock-recommendations')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async getRestockRecommendations(
    @Query('windowDays') windowDays?: string,
    @Query('leadTimeDays') leadTimeDays?: string,
    @Query('safetyDays') safetyDays?: string,
  ) {
    return this.productService.getRestockRecommendations({
      windowDays: windowDays ? Number(windowDays) : undefined,
      leadTimeDays: leadTimeDays ? Number(leadTimeDays) : undefined,
      safetyDays: safetyDays ? Number(safetyDays) : undefined,
    });
  }

  @Get(':id/reviews')
  async getProductReviews(
    @Param('id') id: string,
    @Query() query: ProductReviewQueryDto,
  ) {
    return this.productService.getProductReviews(id, query);
  }

  @Get(':id/meta')
  async getProductMeta(@Param('id') id: string) {
    return this.productService.getProductMeta(id);
  }

  @Get(':id/frequently-bought-together')
  async getFrequentlyBoughtTogether(
    @Param('id') id: string,
    @Query('limit') limit?: string,
  ) {
    const take = limit ? Number(limit) : 4;
    return this.productService.getFrequentlyBoughtTogether(id, take);
  }

  // Rekomendasi produk (content-based). OptionalAuth: personal kalau login, populer kalau tamu.
  @Get('recommendations')
  @UseGuards(OptionalAuthGuard)
  async getRecommendations(
    @CurrentUser() user: any,
    @Query('limit') limit?: string,
  ) {
    const take = limit ? Number(limit) : 10;
    return this.productService.getRecommendations(user?.sub ?? null, take);
  }

  @Get()
  async getAllProducts(
    @CurrentUser() user: any,
    @Query() query: ProductQueryDto,
  ) {
    return this.productService.getAllProduct(query, user);
  }

  // Catat bahwa user membuka detail produk (sumber sinyal rekomendasi).
  @Post(':id/view')
  @UseGuards(AuthGuard)
  @ApiParam({ name: 'id', type: String, description: 'Product ID' })
  async recordProductView(@CurrentUser() user: any, @Param('id') id: string) {
    return this.productService.recordProductView(user.sub, id);
  }

  // Catat kata pencarian user (sinyal rekomendasi). OptionalAuth: tamu → diabaikan.
  @Post('search-log')
  @UseGuards(OptionalAuthGuard)
  async recordSearchQuery(
    @CurrentUser() user: any,
    @Body() body: { query?: string },
  ) {
    if (!user?.sub || !body?.query) return { recorded: false };
    return this.productService.recordSearchQuery(user.sub, body.query);
  }

  @Put(':id')
  @UseInterceptors(FileInterceptor('file'))
  @ApiParam({ name: 'id', type: String, description: 'Product ID' })
  @ApiBody({
    description: 'Product update data',
    type: CreateProductDto,
  })
  @UseGuards(AuthGuard)
  async updateProduct(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      name?: string;
      description?: string;
      price?: string;
      stock?: string;
      categoryId?: string;
      updatedBy: string;
      unit: string;
      discountPercentage?: string;
      minQuantityForDiscount?: string;
      bulkDiscountPrice?: string;
      bulkDiscountEnabled?: string;
      code?: string;
      weight?: string;
      weightUnit?: string;
      purchasePrice?: string;
    },
  ) {
    return this.productService.updateProduct(user.sub, id, body, file);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteProduct(@Param('id') id: string) {
    return this.productService.deleteProduct(id);
  }

  @Get(':id')
  async getProductById(@Param('id') id: string, @CurrentUser() user?: any) {
    const userId = user?.sub || null;
    return this.productService.getProductById(id, userId);
  }
}
