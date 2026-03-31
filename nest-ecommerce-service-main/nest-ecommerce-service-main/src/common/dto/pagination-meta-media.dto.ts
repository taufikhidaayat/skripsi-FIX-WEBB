import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationMetaDto } from './pagination-meta.dto';

export class MediaQueryDto extends PaginationMetaDto {
  @ApiProperty({
    required: false,
    description: 'Filter media by media type',
    example: 'banner-01',
  })
  @IsOptional()
  @IsString()
  mediaType?: string;
}
