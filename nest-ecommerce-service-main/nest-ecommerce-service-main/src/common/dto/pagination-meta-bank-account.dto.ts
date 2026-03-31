import { IsOptional, IsString } from 'class-validator';
import { PaginationMetaDto } from './pagination-meta.dto';
import { PaymentMethod } from '@prisma/client';

export class PaginationMetaBankAccountDto extends PaginationMetaDto {
  @IsOptional()
  @IsString()
  filterPaymentType?: PaymentMethod;
}
