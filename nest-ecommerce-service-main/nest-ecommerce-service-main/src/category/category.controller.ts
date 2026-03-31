import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { ApiBody, ApiExtraModels, ApiTags } from '@nestjs/swagger';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../common/dto/category.dto';
import { PaginationMetaDto } from '../common/dto/pagination-meta.dto';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Categories')
@ApiExtraModels(PaginationMetaDto)
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  async getAllCategories(@Query() query: PaginationMetaDto) {
    return this.categoryService.getAllCategories(query);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async getCategoryById(@Param('id') id: string) {
    return this.categoryService.getCategoryById(id);
  }

  @Post()
  @ApiBody({ type: CreateCategoryDto })
  @UseGuards(AuthGuard)
  async createCategory(
    @CurrentUser() user: any,
    @Body() body: { name: string; description?: string },
  ) {
    return this.categoryService.createCategory(user.sub, body);
  }

  @Put(':id')
  @ApiBody({ type: UpdateCategoryDto })
  @UseGuards(AuthGuard)
  async updateCategory(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { name?: string; description?: string },
  ) {
    return this.categoryService.updateCategory(user.sub, id, body);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteCategory(@Param('id') id: string) {
    return this.categoryService.deleteCategory(id);
  }
}
