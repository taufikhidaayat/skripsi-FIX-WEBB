import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PRODUCT_MESSAGE } from '../common/constants/product.constant';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { PrismaService } from '../common/prisma/prisma.service';
import { createProductSchema } from '../common/validation/product.schema';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { DEFAULT_IMAGE_PRODUCT_PATH } from '../common/constants/general.constant';
import { ProductReviewQueryDto } from '../common/dto/pagination-meta-product-review.dto';

@Injectable()
export class ProductService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.CREATE, PRODUCT_MESSAGE.FAILURE.CREATE)
  async createProduct(
    userId: string,
    data: {
      name: string;
      description?: string;
      price: string;
      stock?: string;
      categoryId?: string;
      brandId?: string;
      createdBy: string;
      imageUrl?: string;
      unit?: string;
      discountPercentage?: string;
      minQuantityForDiscount?: string;
      bulkDiscountPrice?: string;
      code: string;
      weight?: string;
      weightUnit?: string;
      updatedBy?: string;
      purchasePrice?: string;
    },
    file: Express.Multer.File,
  ) {
    createProductSchema.parse(data);
    const {
      name,
      description,
      price,
      stock,
      categoryId,
      brandId,
      createdBy = userId,
      updatedBy = userId,
      unit,
      discountPercentage,
      minQuantityForDiscount,
      bulkDiscountPrice,
      code,
      weight,
      weightUnit,
      purchasePrice,
    } = data;

    let imageUrlUpload = DEFAULT_IMAGE_PRODUCT_PATH;

    if (file) {
      imageUrlUpload =
        await this.cloudinaryService.uploadAndValidateImage(file);
    }

    const priceNumber = parseFloat(price);
    const purchasePriceNumber = parseFloat(purchasePrice);
    const stockNumber = stock ? parseInt(stock, 10) : 0;
    const discountPercentageNumber = parseFloat(discountPercentage) || 0;
    const minQuantityForDiscountNumber =
      parseFloat(minQuantityForDiscount) || 0;
    const bulkDiscountPriceNumber = parseFloat(bulkDiscountPrice) || 0;
    const weightNumber = weight ? parseFloat(weight) : null;

    const newProduct = await this.prisma.product.create({
      data: {
        name,
        description,
        price: priceNumber,
        stock: stockNumber,
        categoryId,
        brandId,
        createdBy,
        updatedBy,
        imageUrl: imageUrlUpload,
        unit: unit || 'pcs',
        discountPercentage: discountPercentageNumber,
        discountPrice:
          priceNumber - (priceNumber * discountPercentageNumber) / 100,
        minQuantityForDiscount: minQuantityForDiscountNumber,
        bulkDiscountPrice: bulkDiscountPriceNumber,
        code,
        weight: weightNumber,
        weightUnit,
        purchasePrice: purchasePriceNumber,
      },
    });

    return newProduct;
  }

  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.CREATE, PRODUCT_MESSAGE.FAILURE.CREATE)
  async rateProduct(
    userId: string,
    productId: string,
    orderItemId: string,
    {
      rating,
      comment,
      isPublic = true,
    }: { rating: number; comment?: string; isPublic?: boolean },
  ) {
    return this.prisma.$transaction(async (prisma) => {
      const product = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      const orderItem = await prisma.orderItem.findFirst({
        where: {
          id: orderItemId,
          productId,
          order: {
            userId,
            orderStatus: 'COMPLETED',
          },
        },
        select: {
          id: true,
          orderId: true,
          isReviewed: true,
        },
      });

      if (!orderItem) {
        throw new BadRequestException(
          'You can only rate products you have purchased',
        );
      }

      const existing = await prisma.productRating.findFirst({
        where: {
          productId,
          userId,
          orderItemId: orderItem.id,
        },
      });

      if (existing) {
        await prisma.productRating.update({
          where: { id: existing.id },
          data: { rating, comment, isPublic },
        });
      } else {
        await prisma.productRating.create({
          data: {
            userId,
            productId,
            orderItemId: orderItem.id,
            rating,
            comment,
            isPublic,
          },
        });
      }

      await prisma.orderItem.update({
        where: { id: orderItem.id },
        data: { isReviewed: true },
      });

      const aggregate = await prisma.productRating.aggregate({
        where: { productId },
        _avg: { rating: true },
        _count: { rating: true },
      });

      await prisma.product.update({
        where: { id: productId },
        data: {
          averageRating: aggregate._avg.rating ?? 0,
          ratingCount: aggregate._count.rating,
        },
      });

      return { success: true };
    });
  }

  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getProductReviews(productId: string, query: ProductReviewQueryDto) {
    const {
      page = 1,
      limit = 10,
      rating = 'all',
      hasReview = false,
      sortField = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;

    const where: any = { productId };
    if (rating !== 'all') {
      const ratingArray = rating
        .split(',')
        .map((r) => parseInt(r.trim(), 10))
        .filter((r) => !isNaN(r));
      if (ratingArray.length > 0) {
        where.rating = { in: ratingArray };
      }
    }
    if (hasReview) where.comment = { not: null, notIn: ['', ' '] };

    const [reviews, total] = await this.prisma.$transaction([
      this.prisma.productRating.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortField]: sortOrder },
        include: { user: true },
      }),
      this.prisma.productRating.count({ where }),
    ]);

    const ratingCounts = await this.prisma.productRating.groupBy({
      by: ['rating'],
      where: { productId },
      _count: true,
    });

    const ratingDistribution: Record<string, number> = {
      '1': 0,
      '2': 0,
      '3': 0,
      '4': 0,
      '5': 0,
    };
    ratingCounts.forEach((r) => {
      ratingDistribution[r.rating.toString()] = r._count;
    });

    const mappedReviews = reviews.map((r) => ({
      rating: r.rating,
      review: r.comment,
      user: {
        name: r.user?.name,
        avatar: r.user?.profileImageUrl ?? undefined,
      },
      isPublic: r.isPublic,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));

    return {
      data: {
        reviews: mappedReviews,
        ratingDistribution,
      },
      meta: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getAllProduct(
    query: {
      page?: number;
      limit?: number;
      search?: string;
      sortField?: string;
      sortOrder?: 'asc' | 'desc';
      category?: string;
      brand?: string;
      priceRange?: string;
    },
    user?: any,
  ) {
    const {
      page = 1,
      limit = 10,
      search,
      sortField = 'updatedAt',
      sortOrder = 'desc',
      category,
      brand,
      priceRange,
    } = query;

    const skip = (page - 1) * limit;
    const take = Number(limit);

    let priceFilter: Prisma.ProductWhereInput = {};
    if (priceRange) {
      if (priceRange === 'under-10000') {
        priceFilter = { price: { lt: 10000 } };
      } else if (priceRange === '10000-50000') {
        priceFilter = { price: { gte: 10000, lte: 50000 } };
      } else if (priceRange === '50000-100000') {
        priceFilter = { price: { gte: 50000, lte: 100000 } };
      } else if (priceRange === 'above-100000') {
        priceFilter = { price: { gt: 100000 } };
      }
    }

    const where: Prisma.ProductWhereInput = {
      AND: [
        search
          ? {
              OR: [
                {
                  name: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                  },
                },
                {
                  description: {
                    contains: search,
                    mode: Prisma.QueryMode.insensitive,
                  },
                },
                {
                  category: {
                    name: {
                      contains: search,
                      mode: Prisma.QueryMode.insensitive,
                    },
                  },
                },
                {
                  brand: {
                    name: {
                      contains: search,
                      mode: Prisma.QueryMode.insensitive,
                    },
                  },
                },
              ],
            }
          : {},
        category
          ? {
              category: {
                name: {
                  contains: category,
                  mode: Prisma.QueryMode.insensitive,
                },
              },
            }
          : {},
        brand
          ? {
              brand: {
                name: {
                  contains: brand,
                  mode: Prisma.QueryMode.insensitive,
                },
              },
            }
          : {},
        priceFilter,
      ],
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput = {
      [sortField]: sortOrder,
    };

    const [products, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          category: {
            select: { name: true },
          },
          brand: {
            select: { name: true },
          },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    const productsWithCategoryAndBrand = products.map((product) => ({
      ...product,
      categoryName: product.category?.name || null,
      brandName: product.brand?.name || null,
      category: undefined,
      brand: undefined,
      ...((!user || user.role !== 'admin') && {
        createdBy: undefined,
        updatedBy: undefined,
      }),
    }));

    return {
      data: productsWithCategoryAndBrand,
      meta: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
    };
  }

  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.UPDATE, PRODUCT_MESSAGE.FAILURE.UPDATE)
  async updateProduct(
    userId: string,
    id: string,
    data: {
      name?: string;
      description?: string;
      price?: string;
      stock?: string;
      categoryId?: string;
      brandId?: string;
      unit?: string;
      discountPercentage?: string;
      minQuantityForDiscount?: string;
      bulkDiscountPrice?: string;
      code?: string;
      weight?: string;
      weightUnit?: string;
      purchasePrice?: string;
    },
    file?: Express.Multer.File,
  ) {
    const updateData = data;

    const existingProduct = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    let imageUrlUpload: string | null = null;

    if (file) {
      const newImageUrl =
        await this.cloudinaryService.uploadAndValidateImage(file);
      if (
        existingProduct.imageUrl &&
        existingProduct.imageUrl !== DEFAULT_IMAGE_PRODUCT_PATH
      ) {
        await this.cloudinaryService.deleteImage(existingProduct.imageUrl);
      }
      imageUrlUpload = newImageUrl;
    }

    const updatedProduct = await this.prisma.product.update({
      where: { id },
      data: {
        ...updateData,
        price: parseInt(data.price),
        stock: parseInt(data.stock),
        imageUrl: imageUrlUpload || existingProduct.imageUrl,
        updatedBy: userId,
        unit: data.unit,
        discountPercentage: parseInt(data.discountPercentage),
        discountPrice:
          parseInt(data.price) -
          (parseInt(data.price) * parseInt(data.discountPercentage)) / 100,
        minQuantityForDiscount: parseInt(data.minQuantityForDiscount),
        bulkDiscountPrice: parseInt(data.bulkDiscountPrice),
        code: data.code,
        weight: parseInt(data.weight),
        weightUnit: data.weightUnit,
        purchasePrice: parseInt(data.purchasePrice),
      },
    });

    return updatedProduct;
  }

  @HandleErrors(PRODUCT_MESSAGE.SUCCESS.DELETE, PRODUCT_MESSAGE.FAILURE.DELETE)
  async deleteProduct(id: string) {
    const existingProduct = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    await this.prisma.product.delete({
      where: { id },
    });
  }

  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getProductMeta(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { name: true, description: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getProductById(productId: string, userId?: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: { select: { name: true } },
        brand: { select: { name: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let canReview = false;

    if (userId) {
      const hasBought = await this.prisma.orderItem.findFirst({
        where: {
          productId,
          order: {
            userId,
            orderStatus: 'COMPLETED',
          },
        },
      });

      if (hasBought) {
        const alreadyReviewed = await this.prisma.productRating.findFirst({
          where: { productId, userId },
        });

        canReview = !alreadyReviewed;
      }
    }

    return {
      ...product,
      categoryName: product.category?.name || null,
      brandName: product.brand?.name || null,
      category: undefined,
      brand: undefined,
      canReview,
    };
  }

  @HandleErrors(
    PRODUCT_MESSAGE.SUCCESS.RETRIEVE,
    PRODUCT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getProductByCode(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { code: id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }
}
