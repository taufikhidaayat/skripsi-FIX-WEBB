import { Injectable } from '@nestjs/common';
import { BANK_ACCOUNT_MESSAGE } from '../common/constants/bank-account.constant';
import { ERROR_CODE_DATA_NOT_FOUND } from '../common/constants/status.constant';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  createBankAccountSchema,
  getBankAccountByIdSchema,
  updateBankAccountSchema,
} from '../common/validation/bank-account.schema';
import { MediaService } from '../media/media.service';
import { PaymentMethod } from '@prisma/client';
import { RoleUser } from '../common/enum/role-user.enum';

@Injectable()
export class BankAccountService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mediaService: MediaService,
  ) {}

  @HandleErrors(
    BANK_ACCOUNT_MESSAGE.SUCCESS.RETRIEVE,
    BANK_ACCOUNT_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAllBankAccounts(
    query: {
      page?: number;
      limit?: number;
      search?: string;
      sortField?: string;
      sortOrder?: 'asc' | 'desc';
      filterPaymentType?: PaymentMethod;
    },
    userRole: RoleUser,
  ) {
    const {
      page = 1,
      limit = 10,
      search,
      sortField = 'updatedAt',
      sortOrder = 'desc',
      filterPaymentType,
    } = query;

    let whereCondition: any = {};

    if (filterPaymentType === PaymentMethod.BANK_TRANSFER) {
      whereCondition.qrisMediaId = null;
    } else if (filterPaymentType === PaymentMethod.QRIS) {
      whereCondition.qrisMediaId = { not: null };
    }

    if (search) {
      whereCondition = {
        ...whereCondition,
        OR: [
          {
            bankName: { contains: search, mode: 'insensitive' },
          },
          {
            bankAccountNumber: { contains: search, mode: 'insensitive' },
          },
          {
            accountHolder: { contains: search, mode: 'insensitive' },
          },
        ],
      };
    }

    if (userRole === RoleUser.USER) {
      whereCondition = {
        ...whereCondition,
        isActive: true,
      };
    }

    const totalItems = await this.prisma.bankAccount.count({
      where: whereCondition,
    });

    const bankAccounts = await this.prisma.bankAccount.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: {
        [sortField]: sortOrder,
      },
      where: whereCondition,
      include: {
        qrisMedia: {
          select: {
            url: true,
          },
        },
      },
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data: bankAccounts,
      meta: {
        page: page,
        limit: limit,
        totalPages: totalPages,
        totalItems: totalItems,
      },
    };
  }

  @HandleErrors(
    BANK_ACCOUNT_MESSAGE.SUCCESS.RETRIEVE,
    BANK_ACCOUNT_MESSAGE.FAILURE.RETRIEVE,
  )
  async getBankAccountById(id: string) {
    getBankAccountByIdSchema.parse({ id });

    const bankAccount = await this.prisma.bankAccount.findUnique({
      where: { id },
      include: {
        qrisMedia: {
          select: {
            url: true,
          },
        },
      },
    });

    if (!bankAccount) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    return bankAccount;
  }

  @HandleErrors(
    BANK_ACCOUNT_MESSAGE.SUCCESS.CREATE,
    BANK_ACCOUNT_MESSAGE.FAILURE.CREATE,
  )
  async createBankAccount(
    userId: string,
    data: {
      bankName?: string;
      bankAccountNumber?: string;
      accountHolderName?: string;
    },
    file?: Express.Multer.File,
  ) {
    createBankAccountSchema.parse(data);

    let qrisMediaId: string | undefined = undefined;

    if (file) {
      const mediaId = await this.mediaService.createRawMedia(
        userId,
        {
          name: 'QRIS Bank Account',
          description: `QRIS for ${data.bankName} - ${data.bankAccountNumber}`,
          sequence: '0',
          mediaType: 'QRIS',
        },
        file,
      );
      qrisMediaId = mediaId;
    }

    const newBankAccount = await this.prisma.bankAccount.create({
      data: {
        bankName: data.bankName,
        bankAccountNumber: data.bankAccountNumber,
        accountHolder: data.accountHolderName,
        createdBy: userId,
        qrisMediaId,
        isActive: false,
      },
      include: {
        qrisMedia: true,
      },
    });

    return newBankAccount;
  }

  @HandleErrors(
    BANK_ACCOUNT_MESSAGE.SUCCESS.UPDATE,
    BANK_ACCOUNT_MESSAGE.FAILURE.UPDATE,
  )
  async updateBankAccount(
    userId: string,
    id: string,
    data: {
      bankName?: string;
      bankAccountNumber?: string;
      accountHolderName?: string;
      isActive?: string;
    },
    file?: Express.Multer.File,
  ) {
    updateBankAccountSchema.parse(data);

    const existingBankAccount = await this.prisma.bankAccount.findUnique({
      where: { id },
    });

    if (!existingBankAccount) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    let qrisMediaId = existingBankAccount.qrisMediaId;

    if (file) {
      if (qrisMediaId) {
        await this.mediaService.deleteMedia(qrisMediaId);
      }

      const newMediaId = await this.mediaService.createRawMedia(
        userId,
        {
          name: `QRIS ${data.bankName || existingBankAccount.bankName}`,
          description: `QRIS image for bank account`,
          sequence: '0',
          mediaType: 'QRIS',
        },
        file,
      );
      qrisMediaId = newMediaId;
    }

    const updateData: any = {
      updatedBy: userId,
      qrisMediaId,
    };

    if (data.bankName !== undefined) updateData.bankName = data.bankName;
    if (data.bankAccountNumber !== undefined)
      updateData.bankAccountNumber = data.bankAccountNumber;
    if (data.accountHolderName !== undefined)
      updateData.accountHolder = data.accountHolderName;
    if (data.isActive !== undefined)
      updateData.isActive = data.isActive === 'true';

    const updatedBankAccount = await this.prisma.bankAccount.update({
      where: { id },
      data: updateData,
      include: { qrisMedia: true },
    });

    return updatedBankAccount;
  }

  @HandleErrors(
    BANK_ACCOUNT_MESSAGE.SUCCESS.DELETE,
    BANK_ACCOUNT_MESSAGE.FAILURE.DELETE,
  )
  async deleteBankAccount(id: string) {
    getBankAccountByIdSchema.parse({ id });

    await this.prisma.bankAccount.delete({
      where: { id },
    });
  }
}
