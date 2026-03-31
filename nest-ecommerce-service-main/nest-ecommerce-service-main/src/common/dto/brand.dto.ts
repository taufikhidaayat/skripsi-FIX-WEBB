import { ApiProperty } from '@nestjs/swagger';

export class CreateBrandDto {
  @ApiProperty({ example: 'Indokuws Tbk' })
  name: string;

  @ApiProperty({ example: 'Brand for electronic products', required: false })
  description?: string;

  @ApiProperty({
    example: '/images/default-product-image.webp',
    required: false,
  })
  logoUrl?: string;

  @ApiProperty({ example: 'Admin' })
  createdBy?: string;
}

export class UpdateBrandDto {
  @ApiProperty({ example: 'Indokuws Tbk', required: false })
  name: string;

  @ApiProperty({ example: 'Brand for electronic products', required: false })
  description?: string;

  @ApiProperty({
    example: '/images/default-product-image.webp',
    required: false,
  })
  logoUrl?: string;

  @ApiProperty({ example: 'Admin' })
  updatedBy?: string;
}
