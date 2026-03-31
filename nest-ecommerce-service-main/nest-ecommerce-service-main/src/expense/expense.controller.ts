import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ExpenseService } from './expense.service';
import { ApiBody, ApiExtraModels, ApiTags } from '@nestjs/swagger';
import {
  CreateExpenseDto,
  UpdateExpenseDto,
} from '../common/dto/expense.dto';
import { PaginationMetaDto } from '../common/dto/pagination-meta.dto';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Expenses')
@ApiExtraModels(PaginationMetaDto)
@Controller('expenses')
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Get()
  @UseGuards(AuthGuard)
  async getAllExpenses(@Query() query: PaginationMetaDto) {
    return this.expenseService.getAllExpenses(query);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async getExpenseById(@Param('id') id: string) {
    return this.expenseService.getExpenseById(id);
  }

  @Post()
  @UseGuards(AuthGuard)
  @ApiBody({ type: CreateExpenseDto })
  async createExpense(
    @CurrentUser() user: any,
    @Body()
    body: {
      name: string;
      quantity: number;
      unitPrice: number;
      transactionDate: string;
      note?: string;
    },
  ) {
    return this.expenseService.createExpense(user.sub, body);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  @ApiBody({ type: UpdateExpenseDto })
  async updateExpense(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body()
    body: {
      name?: string;
      quantity?: number;
      unitPrice?: number;
      transactionDate?: string;
      note?: string;
    },
  ) {
    return this.expenseService.updateExpense(user.sub, id, body);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteExpense(@Param('id') id: string) {
    return this.expenseService.deleteExpense(id);
  }
}
