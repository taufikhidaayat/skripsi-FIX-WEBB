import { Prisma } from '@prisma/client';
import {
  ERROR_CODE_DATA_NOT_FOUND,
  ERROR_MESSAGE_DATA_NOT_FOUND,
  ERROR_MESSAGE_DATABASE_ERROR_OCCURRED,
  ERROR_MESSAGE_FOREIGN_KEY_CONSTRAINT,
  ERROR_MESSAGE_SAME_PASSWORD,
  ERROR_MESSAGE_VALIDATION_FAILED,
  ERROR_MESSAGE_VALIDATION_FAILED_ENUM,
  FAILURE_MESSAGE_OPERATION_FAILED,
  PRISMA_ERROR_CODE_FOREIGN_KEY_CONSTRAINT,
  PRISMA_ERROR_CODE_INVALID_DATA_TYPE,
  PRISMA_ERROR_CODE_RECORD_NOT_FOUND,
  PRISMA_ERROR_CODE_UNIQUE_CONSTRAINT,
  STATUS_FAILURE,
  STATUS_SUCCESS,
  SUCCESS_MESSAGE_OPERATION_SUCCESSFUL,
} from '../constants/status.constant';
import { BaseResponse } from '../dto/base-response.dto';
import { HttpException, HttpStatus, NotFoundException } from '@nestjs/common';

export function HandleErrors<T>(
  successMessage = SUCCESS_MESSAGE_OPERATION_SUCCESSFUL,
  failureMessage = FAILURE_MESSAGE_OPERATION_FAILED,
  emptyDataFallback: T | null = null,
) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      try {
        const result = await originalMethod.apply(this, args);

        if (Array.isArray(result) && result.length === 0) {
          return new BaseResponse({
            status: STATUS_SUCCESS,
            message: successMessage,
            data: emptyDataFallback,
          });
        }

        return new BaseResponse({
          status: STATUS_SUCCESS,
          message: successMessage,
          data: result,
        });
      } catch (error) {
        console.log(error);
        if (error instanceof NotFoundException) {
          throw new HttpException(
            {
              status: STATUS_FAILURE,
              message: error.message || ERROR_MESSAGE_DATA_NOT_FOUND,
              data: emptyDataFallback,
            },
            HttpStatus.NOT_FOUND,
          );
        }

        // Lewatkan HttpException kustom (mis. 409 Conflict) apa adanya — supaya
        // pesan & status code-nya tidak tertelan menjadi 500 generik di bawah.
        if (error instanceof HttpException) {
          throw error;
        }

        if (error?.name === 'ZodError' && Array.isArray(error.issues)) {
          const errorMessages = error.issues.map(
            (err: { path: (string | number)[]; message: string }) =>
              `${err.path.join('.')} is ${err.message}`,
          );
          throw new HttpException(
            {
              status: STATUS_FAILURE,
              message: ERROR_MESSAGE_VALIDATION_FAILED,
              error: errorMessages,
            },
            HttpStatus.BAD_REQUEST,
          );
        } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
          const errorMessage =
            error.code === PRISMA_ERROR_CODE_UNIQUE_CONSTRAINT
              ? `Data ${error.meta?.target || 'field'} already exists`
              : error.code === PRISMA_ERROR_CODE_RECORD_NOT_FOUND
                ? ERROR_MESSAGE_DATA_NOT_FOUND
                : error.code === PRISMA_ERROR_CODE_FOREIGN_KEY_CONSTRAINT
                  ? ERROR_MESSAGE_FOREIGN_KEY_CONSTRAINT
                  : ERROR_MESSAGE_DATABASE_ERROR_OCCURRED;

          throw new HttpException(
            {
              status: STATUS_FAILURE,
              message: errorMessage,
              error:
                error.meta?.message ||
                error.meta?.cause ||
                error.meta?.field_name,
            },
            error.code === PRISMA_ERROR_CODE_UNIQUE_CONSTRAINT
              ? HttpStatus.CONFLICT
              : error.code === PRISMA_ERROR_CODE_FOREIGN_KEY_CONSTRAINT ||
                  error.code === PRISMA_ERROR_CODE_INVALID_DATA_TYPE
                ? HttpStatus.BAD_REQUEST
                : error.code === PRISMA_ERROR_CODE_RECORD_NOT_FOUND
                  ? HttpStatus.NOT_FOUND
                  : HttpStatus.INTERNAL_SERVER_ERROR,
          );
        } else if (error instanceof Prisma.PrismaClientValidationError) {
          const errorMessage = ERROR_MESSAGE_VALIDATION_FAILED;

          throw new HttpException(
            {
              status: STATUS_FAILURE,
              message: errorMessage,
              error: ERROR_MESSAGE_VALIDATION_FAILED_ENUM,
            },
            HttpStatus.BAD_REQUEST,
          );
        } else if (error.message == ERROR_CODE_DATA_NOT_FOUND) {
          throw new HttpException(
            {
              status: STATUS_FAILURE,
              message: ERROR_MESSAGE_DATA_NOT_FOUND,
              data: emptyDataFallback,
            },
            HttpStatus.NOT_FOUND,
          );
        }

        if (error.message === ERROR_MESSAGE_SAME_PASSWORD) {
          throw new HttpException(
            {
              status: STATUS_FAILURE,
              message: error.message,
            },
            HttpStatus.BAD_REQUEST,
          );
        }

        throw new HttpException(
          {
            status: STATUS_FAILURE,
            message: failureMessage,
          },
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    };
  };
}
