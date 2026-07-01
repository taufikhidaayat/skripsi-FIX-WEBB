import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  Put,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { Gender } from '../common/enum/gender.enum';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/dto/interface/jwt-payload.interface';
import { RegisterUserDto } from '../common/dto/register-user.dto';
import { RoleUser } from '../common/enum/role-user.enum';
import { Roles } from '../common/decorators/roles.decorators';
import { RolesGuard } from '../auth/roles.guard';
import { Role } from '@prisma/client';
import { PaginationMetaUserDto } from '../common/dto/pagination-meta-user.dto';
import { ForgotPasswordDto } from '../common/dto/forgot-password.dto';
import { ResetPasswordDto } from '../common/dto/reset-password.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  async register(
    @Body()
    body: RegisterUserDto,
  ) {
    return this.userService.register(body);
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    const result = await this.userService.login(body.email, body.password);

    return result.data;
  }

  @Post('verify')
  async verify(@Query('token') token: string) {
    return this.userService.verifyEmail(token);
  }

  @Post('forgot-password')
  async requestForgotPassword(@Body() body: ForgotPasswordDto) {
    return this.userService.requestForgotPassword(body.email);
  }

  @Post('reset-password')
  async resetPassword(@Body() body: ResetPasswordDto) {
    return this.userService.resetPassword(body.token, body.newPassword);
  }

  @Get('reset-password/verify')
  async verifyResetToken(@Query('token') token: string) {
    return this.userService.verifyResetToken(token);
  }

  @UseGuards(AuthGuard)
  @Get('auth')
  async getAuth(@CurrentUser() user: any) {
    return user;
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  @Get()
  async getAllUsers(@Query() query: PaginationMetaUserDto) {
    return this.userService.getAllUsers(query);
  }

  @UseGuards(AuthGuard)
  @Get('profile')
  async getProfile(@CurrentUser() user: JwtPayload) {
    return this.userService.getProfile(user.sub);
  }

  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async getUserById(@Param('id') id: string) {
    return this.userService.getUserById(id);
  }

  @UseGuards(AuthGuard)
  @Put('profile')
  async updateProfile(
    @CurrentUser() user: JwtPayload,
    @Body()
    body: {
      name?: string;
      phone?: string;
      address?: string;
      languagePreference?: string;
      birthDate?: string;
      gender?: Gender;
      latitude?: number;
      longitude?: number;
    },
  ) {
    return this.userService.updateProfile(
      user.sub,
      body.name,
      body.phone,
      body.address,
      body.languagePreference,
      body.birthDate,
      body.gender,
      body.latitude,
      body.longitude,
    );
  }

  @UseGuards(AuthGuard)
  @Put('change-password')
  async changePassword(
    @CurrentUser() user: JwtPayload,
    @Body() body: { currentPassword: string; newPassword: string },
  ) {
    return this.userService.changePassword(
      user.sub,
      body.currentPassword,
      body.newPassword,
    );
  }

  @UseGuards(AuthGuard)
  @Put('avatar')
  @UseInterceptors(FileInterceptor('file'))
  async updateAvatar(
    @CurrentUser() user: JwtPayload,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.userService.updateAvatar(user.sub, file);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  @Put(':id')
  async updateUser(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body()
    body: {
      role?: Role;
      isActive?: boolean;
    },
  ) {
    if (user.sub === id && body.isActive === false) {
      throw new BadRequestException('You cannot deactivate your own account');
    }
    return this.userService.updateUser(id, body.role, body.isActive);
  }

  // Endpoint to get user data based on a key
  // This is a mock implementation. In a real-world scenario, you would fetch this data from a database or another service.
  @Get('get-credit-data')
  async getData(@Query('key') key: string) {
    const validKey = '1526c97b-8ec9-40e5-8f42-ed6ffc851313';

    if (key !== validKey) {
      return { error: 'Invalid key' };
    }

    return {
      vehicleType: 'MOBIL',
      vehicleYear: 2024,
      newVehicle: true,
      loanAmount: 1.0e8,
      loanTerm: '3 years',
      downPayment: 3.5e7,
    };
  }
}
