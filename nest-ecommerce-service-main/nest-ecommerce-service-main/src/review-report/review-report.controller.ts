import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ReviewReportService } from './review-report.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorators';
import { RoleUser } from '../common/enum/role-user.enum';
import { ReviewReportReason } from '@prisma/client';

@ApiTags('Review Report')
@Controller('review-reports')
export class ReviewReportController {
  constructor(private readonly reviewReportService: ReviewReportService) {}

  @Post()
  @UseGuards(AuthGuard)
  async reportReview(
    @CurrentUser() user: any,
    @Body() body: { reviewId: string; reason: ReviewReportReason; note?: string },
  ) {
    return this.reviewReportService.reportReview(
      user.sub,
      body.reviewId,
      body.reason,
      body.note,
    );
  }

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async getAllReports() {
    return this.reviewReportService.getAllReports();
  }

  @Get('product/:productId')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async getReportsByProduct(@Param('productId') productId: string) {
    return this.reviewReportService.getReportsByProduct(productId);
  }

  @Patch('review/:reviewId/visibility')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async setReviewVisibility(
    @CurrentUser() user: any,
    @Param('reviewId') reviewId: string,
    @Body() body: { isHidden: boolean },
  ) {
    return this.reviewReportService.setReviewVisibility(
      user.sub,
      reviewId,
      body.isHidden,
    );
  }

  @Delete('review/:reviewId')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async dismissReportsForReview(@Param('reviewId') reviewId: string) {
    return this.reviewReportService.dismissReportsForReview(reviewId);
  }
}
