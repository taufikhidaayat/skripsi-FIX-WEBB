import { Module } from '@nestjs/common';
import { BankAccountController } from './bank-account.controller';
import { AuthModule } from '../auth/auth.module';
import { BankAccountService } from './bank-account.service';
import { MediaModule } from '../media/media.module';
import { CloudinaryModule } from '../common/cloudinary/cloudinary.module';

@Module({
  imports: [AuthModule, MediaModule, CloudinaryModule],
  controllers: [BankAccountController],
  providers: [BankAccountService],
})
export class BankAccountModule {}
