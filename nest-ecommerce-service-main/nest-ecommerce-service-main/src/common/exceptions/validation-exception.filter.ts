import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
} from '@nestjs/common';
import { Response } from 'express';
import { BaseResponse } from '../dto/base-response.dto';
import { STATUS_FAILURE } from '../constants/status.constant';

@Catch(BadRequestException)
export class ValidationExceptionFilter implements ExceptionFilter {
  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();

    const exceptionResponse = exception.getResponse() as any;

    const baseResponse = new BaseResponse({
      status: STATUS_FAILURE,
      message: 'Validation failed',
      error: Array.isArray(exceptionResponse.message)
        ? exceptionResponse.message
        : [exceptionResponse.message],
    });

    response.status(status).json(baseResponse);
  }
}
