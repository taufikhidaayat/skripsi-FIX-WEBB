import { ApiProperty } from '@nestjs/swagger';
import { PaymentStatus } from '../enum/payment-status.enum';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: 'd46cc5de-0947-46f8-9656-2f12e91e0fb2' })
  orderId: string;

  @ApiProperty({
    example: 'https://example.com/payment-proof.jpg',
    required: false,
  })
  @IsString()
  @IsOptional()
  paymentProof?: string;

  @ApiProperty({ example: '2023-10-01T12:00:00Z', required: false })
  @IsOptional()
  paidAt?: string;
}

export class UpdatePaymentDto {
  @ApiProperty({ example: 'PENDING' })
  @IsEnum(PaymentStatus)
  paymentStatus: PaymentStatus;
}
