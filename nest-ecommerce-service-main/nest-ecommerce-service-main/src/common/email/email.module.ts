import { Module } from '@nestjs/common';
import { EmailProvider } from './email.provider';

@Module({
  providers: [EmailProvider],
  exports: ['RESEND_CLIENT'],
})
export class EmailModule {}
