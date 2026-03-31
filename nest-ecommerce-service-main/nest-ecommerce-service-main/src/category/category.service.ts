import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  createCategorySchema,
  getCategoryByIdSchema,
  updateCategorySchema,
} from '../common/validation/category.schema';
import { WinstonLoggerService } from '../common/logger/logger.service';
import { capitalizeWords } from '../common/utils/capitalize-word.util';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { ERROR_CODE_DATA_NOT_FOUND } from '../common/constants/status.constant';
import { CATEGORY_MESSAGE } from '../common/constants/category.constant';

@Injectable()
export class CategoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: WinstonLoggerService,
  ) {}

  @HandleErrors(
    CATEGORY_MESSAGE.SUCCESS.RETRIEVE,
    CATEGORY_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAllCategories(query: {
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

    const totalItems = await this.prisma.category.count({
      where: whereCondition,
    });

    const categories = await this.prisma.category.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: {
        [sortField]: sortOrder,
      },
      where: whereCondition,
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data: categories,
      meta: {
        page: page,
        limit: limit,
        totalPages: totalPages,
        totalItems: totalItems,
      },
    };
  }

  @HandleErrors(
    CATEGORY_MESSAGE.SUCCESS.RETRIEVE,
    CATEGORY_MESSAGE.FAILURE.RETRIEVE,
  )
  async getCategoryById(id: string) {
    getCategoryByIdSchema.parse({ id });

    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    return category;
  }

  @HandleErrors(
    CATEGORY_MESSAGE.SUCCESS.CREATE,
    CATEGORY_MESSAGE.FAILURE.CREATE,
  )
  async createCategory(
    userId: string,
    data: {
      name: string;
      description?: string;
    },
  ) {
    createCategorySchema.parse(data);
    data.name = capitalizeWords(data.name);

    const newCategory = await this.prisma.category.create({
      data: {
        ...data,
        createdBy: userId,
      },
    });

    return {
      id: newCategory.id,
      name: newCategory.name,
      description: newCategory.description,
    };
  }

  @HandleErrors(
    CATEGORY_MESSAGE.SUCCESS.UPDATE,
    CATEGORY_MESSAGE.FAILURE.UPDATE,
  )
  async updateCategory(
    userId: string,
    id: string,
    data: { name?: string; description?: string },
  ) {
    updateCategorySchema.parse({ id });

    data.name = capitalizeWords(data.name);
    const updatedCategory = await this.prisma.category.update({
      where: { id },
      data: {
        ...data,
        updatedBy: userId,
      },
    });

    return updatedCategory;
  }

  @HandleErrors(
    CATEGORY_MESSAGE.SUCCESS.DELETE,
    CATEGORY_MESSAGE.FAILURE.DELETE,
  )
  async deleteCategory(id: string) {
    getCategoryByIdSchema.parse({ id });

    await this.prisma.category.delete({
      where: { id },
    });
  }
}
