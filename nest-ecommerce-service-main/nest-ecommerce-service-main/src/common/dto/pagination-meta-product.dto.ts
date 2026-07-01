import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationMetaDto } from './pagination-meta.dto';

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class ProductQueryDto extends PaginationMetaDto {
  @ApiProperty({
    required: false,
    description: 'Search keyword',
    example: 'pepper',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({
    required: false,
    description: 'Sort field name',
    example: 'updatedAt',
  })
  @IsOptional()
  @IsString()
  sortField?: string;

  @ApiProperty({
    required: false,
    description: 'Sort order',
    example: 'desc',
    enum: SortOrder,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder;

  @ApiProperty({
    required: false,
    description: 'Filter by category name',
    example: 'groceries',
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({
    required: false,
    description: 'Filter by price range',
    example: 'under-10000',
  })
  @IsOptional()
  @IsString()
  priceRange?: string;

  @ApiProperty({
    required: false,
    description: 'Filter by brand name',
    example: 'brandA',
  })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiProperty({
    required: false,
    description:
      'Pencarian persis (substring nama/kode) tanpa fuzzy. Dipakai POS/CMS. Kirim "true".',
    example: 'true',
  })
  @IsOptional()
  @IsString()
  precise?: string;
}
