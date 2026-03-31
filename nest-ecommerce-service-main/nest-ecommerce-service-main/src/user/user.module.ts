import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { UserAddressService } from './user-address.service';
import { UserAddressController } from './user-address.controller';
import { AuthModule } from '../auth/auth.module';
import { CloudinaryModule } from '../common/cloudinary/cloudinary.module';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { EmailModule } from '../common/email/email.module';
import { EmailService } from '../common/email/email.service';

@Module({
  imports: [AuthModule, CloudinaryModule, EmailModule],
  providers: [UserService, UserAddressService, CloudinaryService, EmailService],
  controllers: [UserAddressController, UserController],
})
export class UserModule {}
