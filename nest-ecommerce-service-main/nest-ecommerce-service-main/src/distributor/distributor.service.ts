import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  createDistributorSchema,
  getDistributorByIdSchema,
  updateDistributorSchema,
} from '../common/validation/distributor.schema';
import { capitalizeWords } from '../common/utils/capitalize-word.util';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { ERROR_CODE_DATA_NOT_FOUND } from '../common/constants/status.constant';
import { DISTRIBUTOR_MESSAGE } from '../common/constants/distributor.constant';

@Injectable()
export class DistributorService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors(
    DISTRIBUTOR_MESSAGE.SUCCESS.RETRIEVE,
    DISTRIBUTOR_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAllDistributors(query: {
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
      sortField = 'transactionDate',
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

    const totalItems = await this.prisma.distributor.count({
      where: whereCondition,
    });

    const distributors = await this.prisma.distributor.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: {
        [sortField]: sortOrder,
      },
      where: whereCondition,
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data: distributors,
      meta: {
        page: page,
        limit: limit,
        totalPages: totalPages,
        totalItems: totalItems,
      },
    };
  }

  @HandleErrors(
    DISTRIBUTOR_MESSAGE.SUCCESS.RETRIEVE,
    DISTRIBUTOR_MESSAGE.FAILURE.RETRIEVE,
  )
  async getDistributorById(id: string) {
    getDistributorByIdSchema.parse({ id });

    const distributor = await this.prisma.distributor.findUnique({
      where: { id },
    });

    if (!distributor) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    return distributor;
  }

  @HandleErrors(
    DISTRIBUTOR_MESSAGE.SUCCESS.CREATE,
    DISTRIBUTOR_MESSAGE.FAILURE.CREATE,
  )
  async createDistributor(
    userId: string,
    data: {
      name: string;
      transactionDate: string;
      amount: number;
      note?: string;
    },
  ) {
    createDistributorSchema.parse(data);
    data.name = capitalizeWords(data.name);

    const newDistributor = await this.prisma.distributor.create({
      data: {
        name: data.name,
        transactionDate: new Date(data.transactionDate),
        amount: data.amount,
        note: data.note,
        createdBy: userId,
      },
    });

    return newDistributor;
  }

  @HandleErrors(
    DISTRIBUTOR_MESSAGE.SUCCESS.UPDATE,
    DISTRIBUTOR_MESSAGE.FAILURE.UPDATE,
  )
  async updateDistributor(
    userId: string,
    id: string,
    data: {
      name?: string;
      transactionDate?: string;
      amount?: number;
      note?: string;
    },
  ) {
    updateDistributorSchema.parse({ id });

    const existingDistributor = await this.prisma.distributor.findUnique({
      where: { id },
    });

    if (!existingDistributor) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    if (data.name) {
      data.name = capitalizeWords(data.name);
    }

    const updateData: any = {
      ...data,
      updatedBy: userId,
    };

    if (data.transactionDate) {
      updateData.transactionDate = new Date(data.transactionDate);
    }

    const updatedDistributor = await this.prisma.distributor.update({
      where: { id },
      data: updateData,
    });

    return updatedDistributor;
  }

  @HandleErrors(
    DISTRIBUTOR_MESSAGE.SUCCESS.DELETE,
    DISTRIBUTOR_MESSAGE.FAILURE.DELETE,
  )
  async deleteDistributor(id: string) {
    getDistributorByIdSchema.parse({ id });

    await this.prisma.distributor.delete({
      where: { id },
    });
  }
}
