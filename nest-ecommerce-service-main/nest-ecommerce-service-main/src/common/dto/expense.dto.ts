import { ApiProperty } from '@nestjs/swagger';

export class CreateExpenseDto {
  @ApiProperty({ example: 'Isolasi' })
  name: string;

  @ApiProperty({ example: 5 })
  quantity: number;

  @ApiProperty({ example: 15000 })
  unitPrice: number;

  @ApiProperty({ example: '2026-03-25' })
  transactionDate: string;

  @ApiProperty({ example: 'Beli isolasi untuk packing', required: false })
  note?: string;
}

export class UpdateExpenseDto {
  @ApiProperty({ example: 'Isolasi', required: false })
  name?: string;

  @ApiProperty({ example: 5, required: false })
  quantity?: number;

  @ApiProperty({ example: 15000, required: false })
  unitPrice?: number;

  @ApiProperty({ example: '2026-03-25', required: false })
  transactionDate?: string;

  @ApiProperty({ example: 'Beli isolasi untuk packing', required: false })
  note?: string;
}
