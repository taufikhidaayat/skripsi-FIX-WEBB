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
import { DistributorService } from './distributor.service';
import { ApiBody, ApiExtraModels, ApiTags } from '@nestjs/swagger';
import {
  CreateDistributorDto,
  UpdateDistributorDto,
} from '../common/dto/distributor.dto';
import { PaginationMetaDto } from '../common/dto/pagination-meta.dto';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Distributors')
@ApiExtraModels(PaginationMetaDto)
@Controller('distributors')
export class DistributorController {
  constructor(private readonly distributorService: DistributorService) {}

  @Get()
  @UseGuards(AuthGuard)
  async getAllDistributors(@Query() query: PaginationMetaDto) {
    return this.distributorService.getAllDistributors(query);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async getDistributorById(@Param('id') id: string) {
    return this.distributorService.getDistributorById(id);
  }

  @Post()
  @UseGuards(AuthGuard)
  @ApiBody({ type: CreateDistributorDto })
  async createDistributor(
    @CurrentUser() user: any,
    @Body()
    body: {
      name: string;
      transactionDate: string;
      amount: number;
      note?: string;
    },
  ) {
    return this.distributorService.createDistributor(user.sub, body);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  @ApiBody({ type: UpdateDistributorDto })
  async updateDistributor(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body()
    body: {
      name?: string;
      transactionDate?: string;
      amount?: number;
      note?: string;
    },
  ) {
    return this.distributorService.updateDistributor(user.sub, id, body);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteDistributor(@Param('id') id: string) {
    return this.distributorService.deleteDistributor(id);
  }
}
