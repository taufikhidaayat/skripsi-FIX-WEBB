import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  createBrandSchema,
  getBrandByIdSchema,
  updateBrandSchema,
} from '../common/validation/brand.schema';
import { capitalizeWords } from '../common/utils/capitalize-word.util';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { ERROR_CODE_DATA_NOT_FOUND } from '../common/constants/status.constant';
import { BRAND_MESSAGE } from '../common/constants/brand.constant';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { DEFAULT_IMAGE_BRAND_PATH } from '../common/constants/general.constant';

@Injectable()
export class BrandService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @HandleErrors(
    BRAND_MESSAGE.SUCCESS.RETRIEVE,
    BRAND_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAllBrands(query: {
    page?: number;
    limit?: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const {
      page = 1,
      limit = 10,
      search,
      sortField = 'updatedAt',
      sortOrder = 'desc',
    } = query;

    let whereCondition = {};

    if (search) {
      whereCondition = {
        name: {
          contains: search,
          mode: 'insensitive',
        },
      };
    }

    const totalItems = await this.prisma.brand.count({
      where: whereCondition,
    });

    const brands = await this.prisma.brand.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: {
        [sortField]: sortOrder,
      },
      where: whereCondition,
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data: brands,
      meta: {
        page: page,
        limit: limit,
        totalPages: totalPages,
        totalItems: totalItems,
      },
    };
  }

  @HandleErrors(BRAND_MESSAGE.SUCCESS.RETRIEVE, BRAND_MESSAGE.FAILURE.RETRIEVE)
  async getBrandById(id: string) {
    getBrandByIdSchema.parse({ id });

    const brand = await this.prisma.brand.findUnique({
      where: { id },
    });

    if (!brand) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    return brand;
  }

  @HandleErrors(BRAND_MESSAGE.SUCCESS.CREATE, BRAND_MESSAGE.FAILURE.CREATE)
  async createBrand(
    userId: string,
    data: {
      name: string;
      description?: string;
    },
    file: Express.Multer.File,
  ) {
    createBrandSchema.parse(data);
    data.name = capitalizeWords(data.name);

    let imageUrlUpload = DEFAULT_IMAGE_BRAND_PATH;

    if (file) {
      imageUrlUpload =
        await this.cloudinaryService.uploadAndValidateImage(file);
    }

    const newBrand = await this.prisma.brand.create({
      data: {
        name: data.name,
        description: data.description,
        logoUrl: imageUrlUpload,
        createdBy: userId,
      },
    });

    return {
      id: newBrand.id,
      name: newBrand.name,
      description: newBrand.description,
      logoUrl: newBrand.logoUrl,
    };
  }

  @HandleErrors(BRAND_MESSAGE.SUCCESS.UPDATE, BRAND_MESSAGE.FAILURE.UPDATE)
  async updateBrand(
    userId: string,
    id: string,
    data: { name?: string; description?: string },
    file?: Express.Multer.File,
  ) {
    updateBrandSchema.parse({ id });

    const existingBrand = await this.prisma.brand.findUnique({
      where: { id },
    });

    if (!existingBrand) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    let logoUrl: string | null = null;

    if (file) {
      const newLogoUrl =
        await this.cloudinaryService.uploadAndValidateImage(file);
      if (
        existingBrand.logoUrl &&
        existingBrand.logoUrl !== DEFAULT_IMAGE_BRAND_PATH
      ) {
        await this.cloudinaryService.deleteImage(existingBrand.logoUrl);
      }
      logoUrl = newLogoUrl;
    }

    if (data.name) {
      data.name = capitalizeWords(data.name);
    }

    const updatedBrand = await this.prisma.brand.update({
      where: { id },
      data: {
        ...data,
        logoUrl: logoUrl || existingBrand.logoUrl,
        updatedBy: userId,
      },
    });

    return updatedBrand;
  }

  @HandleErrors(BRAND_MESSAGE.SUCCESS.DELETE, BRAND_MESSAGE.FAILURE.DELETE)
  async deleteBrand(id: string) {
    getBrandByIdSchema.parse({ id });

    await this.prisma.brand.delete({
      where: { id },
    });
  }
}
