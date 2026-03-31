import {
  Controller,
  Post,
  Put,
  Body,
  Param,
  UseInterceptors,
  UploadedFile,
  UseGuards,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { ApiBody, ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { CreatePaymentDto } from '../common/dto/payment.dto';
import { PaginationMetaDto } from '../common/dto/pagination-meta.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Payments')
@ApiExtraModels(PaginationMetaDto)
@Controller('payments')
@UseGuards(AuthGuard)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiBody({ type: CreatePaymentDto })
  async createPayment(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: any,
    @Body()
    body: {
      orderId: string;
    },
  ) {
    return this.paymentService.createPayment(user.sub, body, file);
  }

  @Put('verify-payment/:id')
  async verifyPayment(@CurrentUser() user: any, @Param('id') id: string) {
    return this.paymentService.verifyPayment(user.sub, id);
  }

  @Put('reject-payment/:id')
  async rejectPayment(@CurrentUser() user: any, @Param('id') id: string) {
    return this.paymentService.rejectPayment(user.sub, id);
  }
}
