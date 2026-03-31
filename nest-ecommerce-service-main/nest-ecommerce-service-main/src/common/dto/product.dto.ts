import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'Xiaomi 14T' })
  name: string;

  @ApiProperty({ example: 'Just midrange phone with monster inside' })
  description?: string;

  @ApiProperty({ example: 7000000 })
  price: number;

  @ApiProperty({ example: 6 })
  stock: number;

  @ApiProperty({ example: 'something like UUID LOL' })
  categoryId?: string;

  @ApiProperty({ example: 'Admin' })
  createdBy: string;
}
