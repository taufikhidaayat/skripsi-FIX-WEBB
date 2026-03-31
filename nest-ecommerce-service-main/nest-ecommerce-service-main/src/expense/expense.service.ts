import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  createExpenseSchema,
  getExpenseByIdSchema,
  updateExpenseSchema,
} from '../common/validation/expense.schema';
import { capitalizeWords } from '../common/utils/capitalize-word.util';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { ERROR_CODE_DATA_NOT_FOUND } from '../common/constants/status.constant';
import { EXPENSE_MESSAGE } from '../common/constants/expense.constant';

@Injectable()
export class ExpenseService {
  constructor(private readonly prisma: PrismaService) {}

  @HandleErrors(
    EXPENSE_MESSAGE.SUCCESS.RETRIEVE,
    EXPENSE_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAllExpenses(query: {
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

    const totalItems = await this.prisma.expense.count({
      where: whereCondition,
    });

    const expenses = await this.prisma.expense.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: {
        [sortField]: sortOrder,
      },
      where: whereCondition,
    });

    const totalExpense = await this.prisma.expense.aggregate({
      _sum: {
        totalPrice: true,
      },
      where: whereCondition,
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data: expenses,
      meta: {
        page: page,
        limit: limit,
        totalPages: totalPages,
        totalItems: totalItems,
      },
      summary: {
        totalExpense: totalExpense._sum.totalPrice || 0,
      },
    };
  }

  @HandleErrors(
    EXPENSE_MESSAGE.SUCCESS.RETRIEVE,
    EXPENSE_MESSAGE.FAILURE.RETRIEVE,
  )
  async getExpenseById(id: string) {
    getExpenseByIdSchema.parse({ id });

    const expense = await this.prisma.expense.findUnique({
      where: { id },
    });

    if (!expense) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    return expense;
  }

  @HandleErrors(
    EXPENSE_MESSAGE.SUCCESS.CREATE,
    EXPENSE_MESSAGE.FAILURE.CREATE,
  )
  async createExpense(
    userId: string,
    data: {
      name: string;
      quantity: number;
      unitPrice: number;
      transactionDate: string;
      note?: string;
    },
  ) {
    createExpenseSchema.parse(data);
    data.name = capitalizeWords(data.name);

    const totalPrice = data.quantity * data.unitPrice;

    const newExpense = await this.prisma.expense.create({
      data: {
        name: data.name,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        totalPrice: totalPrice,
        transactionDate: new Date(data.transactionDate),
        note: data.note,
        createdBy: userId,
      },
    });

    return newExpense;
  }

  @HandleErrors(
    EXPENSE_MESSAGE.SUCCESS.UPDATE,
    EXPENSE_MESSAGE.FAILURE.UPDATE,
  )
  async updateExpense(
    userId: string,
    id: string,
    data: {
      name?: string;
      quantity?: number;
      unitPrice?: number;
      transactionDate?: string;
      note?: string;
    },
  ) {
    updateExpenseSchema.parse({ id });

    const existingExpense = await this.prisma.expense.findUnique({
      where: { id },
    });

    if (!existingExpense) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    if (data.name) {
      data.name = capitalizeWords(data.name);
    }

    const quantity = data.quantity ?? Number(existingExpense.quantity);
    const unitPrice = data.unitPrice ?? Number(existingExpense.unitPrice);
    const totalPrice = quantity * unitPrice;

    const updateData: any = {
      ...data,
      totalPrice: totalPrice,
      updatedBy: userId,
    };

    if (data.transactionDate) {
      updateData.transactionDate = new Date(data.transactionDate);
    }

    const updatedExpense = await this.prisma.expense.update({
      where: { id },
      data: updateData,
    });

    return updatedExpense;
  }

  @HandleErrors(
    EXPENSE_MESSAGE.SUCCESS.DELETE,
    EXPENSE_MESSAGE.FAILURE.DELETE,
  )
  async deleteExpense(id: string) {
    getExpenseByIdSchema.parse({ id });

    await this.prisma.expense.delete({
      where: { id },
    });
  }
}
