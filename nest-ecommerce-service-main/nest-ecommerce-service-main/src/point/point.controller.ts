import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/dto/interface/jwt-payload.interface';
import { PointService } from './point.service';

@ApiTags('Points')
@Controller('points')
@UseGuards(AuthGuard)
export class PointController {
  constructor(private readonly pointService: PointService) {}

  @Get('balance')
  async getBalance(@CurrentUser() user: JwtPayload) {
    return this.pointService.getBalance(user.sub);
  }

  @Get('history')
  async getHistory(
    @CurrentUser() user: JwtPayload,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.pointService.getHistory(
      user.sub,
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
    );
  }
}
