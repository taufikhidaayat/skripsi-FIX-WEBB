import { ApiProperty } from '@nestjs/swagger';

export class CreateDistributorDto {
  @ApiProperty({ example: 'Unilever' })
  name: string;

  @ApiProperty({ example: '2026-03-24' })
  transactionDate: string;

  @ApiProperty({ example: 5000000 })
  amount: number;

  @ApiProperty({ example: 'Pembayaran bulan Maret', required: false })
  note?: string;
}

export class UpdateDistributorDto {
  @ApiProperty({ example: 'Unilever', required: false })
  name?: string;

  @ApiProperty({ example: '2026-03-24', required: false })
  transactionDate?: string;

  @ApiProperty({ example: 5000000, required: false })
  amount?: number;

  @ApiProperty({ example: 'Pembayaran bulan Maret', required: false })
  note?: string;
}
