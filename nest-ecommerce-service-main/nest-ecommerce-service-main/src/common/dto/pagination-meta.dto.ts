import { IsOptional, IsInt, IsString, IsIn, Min } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class PaginationMetaDto {
  @ApiProperty({ required: false, description: 'Page number', example: 1 })
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10) || 1)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiProperty({ required: false, description: 'Limit per page', example: 10 })
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10) || 10)
  @IsInt()
  @Min(1)
  limit?: number;

  @ApiProperty({
    required: false,
    description: 'Search query',
    example: 'keyword',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, description: 'Sort field', example: 'name' })
  @IsOptional()
  @IsString()
  sortField?: string;

  @ApiProperty({ required: false, description: 'Sort order', example: 'asc' })
  @IsOptional()
  @IsIn(['asc', 'desc'], { message: 'Sort order must be "asc" or "desc".' })
  sortOrder?: 'asc' | 'desc';
}
