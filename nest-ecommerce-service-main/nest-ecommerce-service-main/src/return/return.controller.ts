import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { ReturnService } from './return.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../common/decorators/roles.decorators';
import { RoleUser } from '../common/enum/role-user.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/dto/interface/jwt-payload.interface';

@ApiTags('Returns')
@Controller('returns')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleUser.ADMIN)
export class ReturnController {
  constructor(private readonly returnService: ReturnService) {}

  @Get()
  async getAllReturns(
    @Query()
    query: {
      page?: number;
      limit?: number;
      search?: string;
      replaced?: 'all' | 'true' | 'false';
      sortField?: string;
      sortOrder?: 'asc' | 'desc';
    },
  ) {
    return this.returnService.getAllReturns(query);
  }

  @Get('summary')
  async getReturnSummary(
    @Query('year') year: string,
    @Query('month') month?: string,
    @Query('date') date?: string,
  ) {
    return this.returnService.getReturnSummary(year ?? 'all', month, date);
  }

  @Get('summary/detail')
  async getReturnReportDetail(
    @Query('year') year: string,
    @Query('month') month?: string,
    @Query('date') date?: string,
  ) {
    return this.returnService.getReturnReportDetail(year ?? 'all', month, date);
  }

  @Get('by-order/:orderId')
  @Roles(RoleUser.USER, RoleUser.ADMIN)
  async getReturnsByOrderId(
    @CurrentUser() user: JwtPayload,
    @Param('orderId') orderId: string,
  ) {
    return this.returnService.getReturnsByOrderId(orderId, user.sub, user.role);
  }

  @Get(':id')
  async getReturnById(@Param('id') id: string) {
    return this.returnService.getReturnById(id);
  }

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async createReturn(
    @CurrentUser() user: JwtPayload,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      orderItemId: string;
      quantity: number | string;
      reason: string;
      adminNotes?: string;
      resolution?: 'REPLACEMENT' | 'REFUND';
    },
  ) {
    return this.returnService.createReturn(user.sub, body, file);
  }

  @Put(':id')
  @UseInterceptors(FileInterceptor('file'))
  async updateReturn(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      quantity: number | string;
      reason: string;
      adminNotes?: string;
      resolution?: 'REPLACEMENT' | 'REFUND';
    },
  ) {
    return this.returnService.updateReturn(id, body, file);
  }

  @Put(':id/replace')
  async markAsReplaced(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: { replacementNotes?: string },
  ) {
    return this.returnService.markAsReplaced(user.sub, id, body);
  }
}
