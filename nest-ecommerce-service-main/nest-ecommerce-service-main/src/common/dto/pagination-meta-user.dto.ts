import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaginationMetaDto } from './pagination-meta.dto';
import { RoleUser } from '../enum/role-user.enum';

export class PaginationMetaUserDto extends PaginationMetaDto {
  @ApiProperty({
    required: false,
    description: 'Filter by User Role Query',
    example: 'ADMIN',
  })
  @IsOptional()
  @IsString()
  filterUserRole?: RoleUser;
}
