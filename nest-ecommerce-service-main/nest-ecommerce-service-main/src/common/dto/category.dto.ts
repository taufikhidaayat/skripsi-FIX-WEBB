import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Electronics' })
  name: string;

  @ApiProperty({ example: 'Category for electronic products', required: false })
  description?: string;
}

export class UpdateCategoryDto {
  @ApiProperty({ example: 'Electronics', required: false })
  name: string;

  @ApiProperty({ example: 'Category for electronic products', required: false })
  description?: string;
}
