import { Module } from '@nestjs/common';
import { ReviewReportController } from './review-report.controller';
import { ReviewReportService } from './review-report.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [ReviewReportController],
  providers: [ReviewReportService],
})
export class ReviewReportModule {}
