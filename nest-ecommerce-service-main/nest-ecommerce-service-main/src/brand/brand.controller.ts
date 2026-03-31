import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UploadedFile,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { BrandService } from './brand.service';
import { ApiBody, ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { CreateBrandDto, UpdateBrandDto } from '../common/dto/brand.dto';
import { PaginationMetaDto } from '../common/dto/pagination-meta.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Brands')
@ApiExtraModels(PaginationMetaDto)
@Controller('brands')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Get()
  async getAllBrands(@Query() query: PaginationMetaDto) {
    return this.brandService.getAllBrands(query);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async getBrandById(@Param('id') id: string) {
    return this.brandService.getBrandById(id);
  }

  @Post()
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiBody({ type: CreateBrandDto })
  async createBrand(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { name: string; description?: string },
  ) {
    return this.brandService.createBrand(user.sub, body, file);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiBody({ type: UpdateBrandDto })
  async updateBrand(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { name?: string; description?: string },
  ) {
    return this.brandService.updateBrand(user.sub, id, body, file);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteBrand(@Param('id') id: string) {
    return this.brandService.deleteBrand(id);
  }
}
