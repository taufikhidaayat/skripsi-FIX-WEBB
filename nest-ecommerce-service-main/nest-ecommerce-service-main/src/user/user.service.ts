import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { HandleErrors } from '../common/decorators/handle-errors.decorator';
import { USER_MESSAGE } from '../common/constants/user.constant';
import {
  createUserSchema,
  getUserByIdSchema,
  loginUserSchema,
} from '../common/validation/user.schema';
import { BaseResponse } from '../common/dto/base-response.dto';
import {
  ERROR_CODE_DATA_NOT_FOUND,
  ERROR_MESSAGE_INVALID_CREDENTIALS,
  STATUS_FAILURE,
  STATUS_SUCCESS,
  SUCCESS_MESSAGE_OPERATION_SUCCESSFUL,
} from '../common/constants/status.constant';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { Gender } from '../common/enum/gender.enum';
import { UserDto } from '../common/dto/user.dto';
import { RegisterUserDto } from '../common/dto/register-user.dto';
import { Role } from '@prisma/client';
import { RoleUser } from '../common/enum/role-user.enum';
import { EmailService } from '../common/email/email.service';
import { formatRemainingTime } from '../common/utils/format-remaining-time.util';
import {
  PASSWORD_CHANGE_MAX,
  getPasswordChangeWaitSeconds,
} from '../common/utils/password-change-cooldown';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly emailService: EmailService,
  ) {}

  @HandleErrors(USER_MESSAGE.SUCCESS.CREATE, USER_MESSAGE.FAILURE.CREATE)
  async register(body: RegisterUserDto) {
    const {
      name,
      email,
      password,
      phone,
      birthdate,
      gender,
      languagePreference,
    } = body;

    createUserSchema.parse({ name, email, password, phone, birthdate, gender });

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      const message = existingUser.isActive
        ? 'User already exists'
        : 'User is inactive, please contact administrator';

      throw new HttpException(
        { status: STATUS_FAILURE, message },
        HttpStatus.CONFLICT,
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const birthDateParsed = birthdate ? new Date(birthdate) : null;
    const verificationToken = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24 hours

    return await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          phone,
          birthDate: birthDateParsed,
          gender,
          address: '',
          profileImageUrl: '/images/default-profile.png',
          languagePreference: languagePreference || 'en',
          lastLoginAt: new Date(),
          isVerified: false,
          verificationToken,
          verificationExpiresAt: expiresAt,
        },
      });

      const verifyUrl = `${process.env.FRONTEND_URL}/verify?token=${verificationToken}`;

      try {
        await this.emailService.sendVerificationEmail(email, verifyUrl);
      } catch (error) {
        console.log('Error sending verification email:', error);
        throw new HttpException(
          {
            status: STATUS_FAILURE,
            message:
              'We could not send verification email. Please try again later.',
          },
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      return {
        name: newUser.name,
        email: newUser.email,
        isVerified: newUser.isVerified,
      };
    });
  }

  @HandleErrors(USER_MESSAGE.SUCCESS.VERIFY, USER_MESSAGE.FAILURE.VERIFY)
  async verifyEmail(token: string) {
    const user = await this.prisma.user.findFirst({
      where: { verificationToken: token },
    });

    if (!user) {
      throw new HttpException(
        { message: 'Invalid or expired token' },
        HttpStatus.BAD_REQUEST,
      );
    }

    if (user.verificationExpiresAt && user.verificationExpiresAt < new Date()) {
      throw new HttpException(
        { message: 'Verification token has expired' },
        HttpStatus.BAD_REQUEST,
      );
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
        verificationExpiresAt: null,
      },
    });

    return null;
  }

  @HandleErrors(
    USER_MESSAGE.SUCCESS.FORGOT_PASSWORD,
    USER_MESSAGE.FAILURE.FORGOT_PASSWORD,
  )
  async requestForgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return null;
    }

    if (user.resetTokenExpiresAt && user.resetTokenExpiresAt > new Date()) {
      return null;
    }

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: token,
        resetTokenExpiresAt: expiresAt,
      },
    });

    const verifyUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    try {
      await this.emailService.sendForgotPasswordEmail(email, verifyUrl);
    } catch (error) {
      console.error('Error sending forgot password email:', error);
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message:
            'We could not send forgot password email. Please try again later.',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return null;
  }

  @HandleErrors(
    USER_MESSAGE.SUCCESS.VERIFY_TOKEN,
    USER_MESSAGE.FAILURE.VERIFY_TOKEN,
  )
  async verifyResetToken(token: string) {
    const user = await this.prisma.user.findFirst({
      where: { resetToken: token },
    });

    if (!user) {
      throw new HttpException(
        { message: 'Invalid or expired token' },
        HttpStatus.BAD_REQUEST,
      );
    }

    if (user.resetTokenExpiresAt && user.resetTokenExpiresAt < new Date()) {
      throw new HttpException(
        { message: 'Reset token has expired' },
        HttpStatus.BAD_REQUEST,
      );
    }

    return null;
  }

  @HandleErrors(
    USER_MESSAGE.SUCCESS.RESET_PASSWORD,
    USER_MESSAGE.FAILURE.RESET_PASSWORD,
  )
  async resetPassword(token: string, newPassword: string) {
    const user = await this.prisma.user.findFirst({
      where: { resetToken: token },
    });

    if (!user) {
      throw new HttpException(
        { message: 'Invalid or expired token' },
        HttpStatus.BAD_REQUEST,
      );
    }

    if (user.resetTokenExpiresAt && user.resetTokenExpiresAt < new Date()) {
      throw new HttpException(
        { message: 'Reset token has expired' },
        HttpStatus.BAD_REQUEST,
      );
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message: 'New password cannot be the same as the old password',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiresAt: null,
      },
    });

    return null;
  }

  async login(email: string, password: string) {
    loginUserSchema.parse({ email, password });

    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message: ERROR_MESSAGE_INVALID_CREDENTIALS,
        },
        HttpStatus.UNAUTHORIZED,
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message: ERROR_MESSAGE_INVALID_CREDENTIALS,
        },
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (!user.isVerified) {
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message:
            'Akun Anda belum diverifikasi. Silakan cek email Anda dan klik tautan verifikasi untuk mengaktifkan akun.',
        },
        HttpStatus.FORBIDDEN,
      );
    }

    const token = this.authService.generateToken(user);

    return new BaseResponse({
      status: STATUS_SUCCESS,
      message: SUCCESS_MESSAGE_OPERATION_SUCCESSFUL,
      data: {
        token: token.token,
        language: user.languagePreference || 'id',
      },
    });
  }

  @HandleErrors(
    USER_MESSAGE.SUCCESS.RETRIEVE,
    USER_MESSAGE.FAILURE.RETRIEVE,
    [],
  )
  async getAllUsers(query: {
    page?: number;
    limit?: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
    filterUserRole?: RoleUser;
  }) {
    const {
      page = 1,
      limit = 10,
      search,
      sortField = 'updatedAt',
      sortOrder = 'desc',
      filterUserRole,
    } = query;

    let whereCondition: any = {};

    if (search) {
      whereCondition = {
        name: {
          contains: search,
          mode: 'insensitive',
        },
      };
    }

    if (filterUserRole) {
      whereCondition.role = filterUserRole;
    }

    const totalItems = await this.prisma.user.count({
      where: whereCondition,
    });

    const users = await this.prisma.user.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: {
        [sortField]: sortOrder,
      },
      where: whereCondition,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true,
        updatedAt: true,
        profileImageUrl: true,
        isActive: true,
        isVerified: true,
      },
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data: users,
      meta: {
        page,
        limit,
        totalPages,
        totalItems,
      },
    };
  }

  @HandleErrors(USER_MESSAGE.SUCCESS.RETRIEVE, USER_MESSAGE.FAILURE.RETRIEVE)
  async getUserById(id: string) {
    getUserByIdSchema.parse({ id });

    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        address: true,
        birthDate: true,
        gender: true,
        profileImageUrl: true,
        createdAt: true,
        updatedAt: true,
        isActive: true,
        languagePreference: true,
        points: true,
      },
    });

    if (!user) {
      throw new Error(ERROR_CODE_DATA_NOT_FOUND);
    }

    return user;
  }

  @HandleErrors(USER_MESSAGE.SUCCESS.RETRIEVE, USER_MESSAGE.FAILURE.RETRIEVE)
  async getProfile(userId: string): Promise<UserDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        address: true,
        birthDate: true,
        gender: true,
        profileImageUrl: true,
        languagePreference: true,
        latitude: true,
        longitude: true,
        passwordChangeCount: true,
        passwordChangeWindowStart: true,
      },
    });

    if (!user) {
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message: USER_MESSAGE.FAILURE.RETRIEVE,
        },
        HttpStatus.NOT_FOUND,
      );
    }

    const formattedPhone = user.phone?.startsWith('+62')
      ? user.phone.slice(3)
      : user.phone;

    const { passwordChangeWindowStart, ...userFields } = user;

    const passwordChangeWaitSeconds = getPasswordChangeWaitSeconds(
      passwordChangeWindowStart,
      user.passwordChangeCount,
    );

    const userDtoPayload = {
      ...userFields,
      phone: formattedPhone,
      passwordChangeWaitSeconds,
    };

    return new UserDto(userDtoPayload);
  }

  @HandleErrors(USER_MESSAGE.SUCCESS.UPDATE, USER_MESSAGE.FAILURE.UPDATE)
  async updateProfile(
    userId: string,
    name?: string,
    phone?: string,
    address?: string,
    languagePreference?: string,
    birthDate?: string,
    gender?: Gender,
    latitude?: number,
    longitude?: number,
  ) {
    const updateData: {
      name?: string;
      phone?: string;
      address?: string;
      profileImageUrl?: string;
      languagePreference?: string;
      birthDate?: Date;
      gender?: Gender;
      latitude?: number;
      longitude?: number;
    } = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = '+62' + phone;
    if (address) updateData.address = address;
    if (languagePreference) updateData.languagePreference = languagePreference;
    if (birthDate) {
      const birthDateParsed = new Date(birthDate);
      if (!isNaN(birthDateParsed.getTime())) {
        updateData.birthDate = birthDateParsed;
      } else {
        throw new HttpException(
          {
            status: STATUS_FAILURE,
            message: 'Invalid birth date format',
          },
          HttpStatus.BAD_REQUEST,
        );
      }
    }
    if (gender) updateData.gender = gender;
    if (latitude !== undefined) updateData.latitude = latitude;
    if (longitude !== undefined) updateData.longitude = longitude;

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        address: true,
        birthDate: true,
        profileImageUrl: true,
        languagePreference: true,
        gender: true,
        latitude: true,
        longitude: true,
      },
    });

    return updatedUser;
  }

  @HandleErrors(USER_MESSAGE.SUCCESS.UPDATE, USER_MESSAGE.FAILURE.UPDATE)
  async updateUser(userId: string, role?: Role, isActive?: boolean) {
    const updateData: {
      role?: Role;
      isActive?: boolean;
    } = {};
    if (role) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        role: true,
        isActive: true,
      },
    });

    return updatedUser;
  }

  @HandleErrors(
    USER_MESSAGE.SUCCESS.CHANGE_PASSWORD,
    USER_MESSAGE.FAILURE.CHANGE_PASSWORD,
  )
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new HttpException(
        { status: STATUS_FAILURE, message: ERROR_CODE_DATA_NOT_FOUND },
        HttpStatus.NOT_FOUND,
      );
    }

    const now = new Date();
    const changeCount = user.passwordChangeCount;

    // Lifetime limit: a user may only ever change their password 3 times.
    if (changeCount >= PASSWORD_CHANGE_MAX) {
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message: 'You can only change your password 3 times per account.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 30-minute cooldown between two consecutive changes.
    const waitSeconds = getPasswordChangeWaitSeconds(
      user.passwordChangeWindowStart,
      changeCount,
    );
    if (waitSeconds > 0) {
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message: `You can change your password again in ${formatRemainingTime(
            waitSeconds * 1000,
          )}.`,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isCurrentPasswordValid) {
      throw new HttpException(
        { status: STATUS_FAILURE, message: 'Current password is incorrect' },
        HttpStatus.BAD_REQUEST,
      );
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message: 'New password cannot be the same as the old password',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        passwordChangeCount: changeCount + 1,
        passwordChangeWindowStart: now,
      },
    });

    return null;
  }

  @HandleErrors(USER_MESSAGE.SUCCESS.UPDATE, USER_MESSAGE.FAILURE.UPDATE)
  async updateAvatar(userId: string, file: Express.Multer.File) {
    let avatar = '';

    if (file) {
      avatar = await this.cloudinaryService.uploadAndValidateImage(file);
    }

    const updateAvatar = await this.prisma.user.update({
      where: { id: userId },
      data: {
        profileImageUrl: avatar,
      },
    });

    return updateAvatar;
  }
}
