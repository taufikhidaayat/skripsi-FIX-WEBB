import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { PaginationMetaDto } from './pagination-meta.dto';
import { Transform } from 'class-transformer';

export class ProductReviewQueryDto extends PaginationMetaDto {
  @ApiProperty({
    required: false,
    description: 'Filter by rating',
    example: '5',
  })
  @IsOptional()
  @IsString()
  rating?: string = 'all';

  @ApiProperty({
    required: false,
    description: 'Filter by review status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  hasReview?: boolean = false;
}
