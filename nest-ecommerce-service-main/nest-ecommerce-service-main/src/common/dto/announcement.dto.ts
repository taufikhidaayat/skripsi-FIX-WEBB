import { ApiProperty } from '@nestjs/swagger';

export class CreateAnnouncementDto {
  @ApiProperty({ example: 'Libur Lebaran' })
  title: string;

  @ApiProperty({ example: 'Toko tutup tanggal 28 Maret - 5 April 2026' })
  content: string;

  @ApiProperty({ example: true, required: false })
  isActive?: boolean;

  @ApiProperty({ example: '2026-03-28', required: false })
  startDate?: string;

  @ApiProperty({ example: '2026-04-05', required: false })
  endDate?: string;
}

export class UpdateAnnouncementDto {
  @ApiProperty({ example: 'Libur Lebaran', required: false })
  title?: string;

  @ApiProperty({ example: 'Toko tutup tanggal 28 Maret - 5 April 2026', required: false })
  content?: string;

  @ApiProperty({ example: true, required: false })
  isActive?: boolean;

  @ApiProperty({ example: '2026-03-28', required: false })
  startDate?: string;

  @ApiProperty({ example: '2026-04-05', required: false })
  endDate?: string;
}
