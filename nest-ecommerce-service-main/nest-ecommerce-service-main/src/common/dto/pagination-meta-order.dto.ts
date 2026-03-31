import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaginationMetaDto } from './pagination-meta.dto';
import { PaymentStatus } from '../enum/payment-status.enum';
import { OrderStatus } from '../enum/order-status.enum';
import { PaymentMethod } from '../enum/payment-method.enum';
import { OrderSource } from '../enum/orde-source.enum';
import { OrderType } from '../enum/order-type.enum';

export class PaginationMetaOrderDto extends PaginationMetaDto {
  @ApiProperty({
    required: false,
    description: 'Filter by Payment Status Query',
    example: 'UNPAID',
  })
  @IsOptional()
  @IsString()
  filterPaymentStatus?: PaymentStatus;

  @ApiProperty({
    required: false,
    description: 'Filter by Order Status Query',
    example: 'PENDING',
  })
  @IsOptional()
  @IsString()
  filterOrderStatus?: OrderStatus;

  @ApiProperty({
    required: false,
    description: 'Filter by Payment Method Query',
    example: 'BANK_TRANSFER',
  })
  @IsOptional()
  @IsString()
  filterPaymentMethod?: PaymentMethod;

  @IsOptional()
  @IsString()
  filterOrderSource?: OrderSource;

  @IsOptional()
  @IsString()
  filterOrderType?: OrderType;
}
