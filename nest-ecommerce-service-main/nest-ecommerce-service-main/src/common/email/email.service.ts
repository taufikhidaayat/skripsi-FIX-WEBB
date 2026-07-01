import { Inject, Injectable } from '@nestjs/common';
import { CreateEmailResponse, Resend } from 'resend';
import {
  EMAIL_LOG_STATUS_FAILED,
  EMAIL_LOG_STATUS_SENT,
  EMAIL_LOG_TYPE_FORGOT_PASSWORD,
  EMAIL_LOG_TYPE_VERIFICATION,
} from '../constants/status.constant';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EmailService {
  constructor(
    @Inject('RESEND_CLIENT') private readonly resend: Resend,
    private readonly prisma: PrismaService,
  ) {}

  async sendVerificationEmail(
    to: string,
    verifyUrl: string,
  ): Promise<CreateEmailResponse> {
    const response = await this.resend.emails.send({
      from: `Toko Langgananku <${process.env.RESEND_FROM_EMAIL}>`,
      to,
      subject: 'Verify your email',
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; text-align: center;">
          <div style="margin-bottom: 16px;">
            <h2 style="color: #111827; font-size: 22px; margin: 0;">Verify Your Email</h2>
            <p style="color: #6b7280; font-size: 14px; margin: 8px 0 0;">Thank you for signing up! Please confirm your email address by clicking the button below.</p>
          </div>
          <div style="margin: 24px 0;">
            <a href="${verifyUrl}" style="background: linear-gradient(90deg, #4f46e5, #6366f1); color: #ffffff; padding: 14px 28px; font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 8px; display: inline-block;">
              Verify Email
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 12px; margin: 0;">
            This link will expire in 24 hours. If you didn’t create an account, you can ignore this message.
          </p>
        </div>
      `,
    });

    if (response.error) {
      const errorMsg =
        (response.error as any).error ||
        (response.error as any).message ||
        'Unknown error';

      await this.prisma.emailLog.create({
        data: {
          email: to,
          type: EMAIL_LOG_TYPE_VERIFICATION,
          status: EMAIL_LOG_STATUS_FAILED,
          error: errorMsg,
        },
      });

      throw new Error(`Failed to send email: ${errorMsg}`);
    }

    await this.prisma.emailLog.create({
      data: {
        email: to,
        type: EMAIL_LOG_TYPE_VERIFICATION,
        status: EMAIL_LOG_STATUS_SENT,
      },
    });

    return response;
  }

  async sendForgotPasswordEmail(
    to: string,
    resetUrl: string,
  ): Promise<CreateEmailResponse> {
    const response = await this.resend.emails.send({
      from: `Toko Langgananku <${process.env.RESEND_FROM_EMAIL}>`,
      to,
      subject: 'Reset your password',
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; text-align: center;">
          <div style="margin-bottom: 16px;">
            <h2 style="color: #111827; font-size: 22px; margin: 0;">Reset Your Password</h2>
            <p style="color: #6b7280; font-size: 14px; margin: 8px 0 0;">We received a request to reset your password. Click the button below to proceed.</p>
          </div>
          <div style="margin: 24px 0;">
            <a href="${resetUrl}" style="background: linear-gradient(90deg, #4f46e5, #6366f1); color: #ffffff; padding: 14px 28px; font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 8px; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 12px; margin: 0;">
            This link will expire in 1 hour. If you didn’t request a password reset, you can ignore this message. 
          </p>
        </div>
      `,
    });
    if (response.error) {
      const errorMsg =
        (response.error as any).error ||
        (response.error as any).message ||
        'Unknown error';
      await this.prisma.emailLog.create({
        data: {
          email: to,
          type: EMAIL_LOG_TYPE_FORGOT_PASSWORD,
          status: EMAIL_LOG_STATUS_FAILED,
          error: errorMsg,
        },
      });
      throw new Error(`Failed to send email: ${errorMsg}`);
    }
    await this.prisma.emailLog.create({
      data: {
        email: to,
        type: EMAIL_LOG_TYPE_FORGOT_PASSWORD,
        status: EMAIL_LOG_STATUS_SENT,
      },
    });
    return response;
  }
}
