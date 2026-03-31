import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { BankAccountService } from './bank-account.service';
import { AuthGuard } from '../auth/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationMetaBankAccountDto } from '../common/dto/pagination-meta-bank-account.dto';

@Controller('bank-account')
export class BankAccountController {
  constructor(private readonly bankAccountService: BankAccountService) {}

  @Get()
  @UseGuards(AuthGuard)
  async getAllBankAccounts(
    @Query() query: PaginationMetaBankAccountDto,
    @CurrentUser() user: any,
  ) {
    return this.bankAccountService.getAllBankAccounts(query, user.role);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async getBankAccountById(@Param('id') id: string) {
    return this.bankAccountService.getBankAccountById(id);
  }

  @Post()
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async createBankAccount(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      bankName?: string;
      bankAccountNumber?: string;
      accountHolderName?: string;
    },
  ) {
    return this.bankAccountService.createBankAccount(user.sub, body, file);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async updateBankAccount(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      bankName?: string;
      bankAccountNumber?: string;
      accountHolderName?: string;
      isActive?: string;
    },
  ) {
    return this.bankAccountService.updateBankAccount(user.sub, id, body, file);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteBankAccount(@Param('id') id: string) {
    return this.bankAccountService.deleteBankAccount(id);
  }
}
