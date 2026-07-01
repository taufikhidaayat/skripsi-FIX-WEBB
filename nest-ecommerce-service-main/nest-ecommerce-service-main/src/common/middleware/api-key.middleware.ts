import {
  HttpException,
  HttpStatus,
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { timingSafeEqual } from 'crypto';
import { STATUS_FAILURE } from '../constants/status.constant';

@Injectable()
export class ApiKeyMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const expected = process.env.API_KEY;
    const provided = req.headers['x-api-key'];

    if (
      !expected ||
      typeof provided !== 'string' ||
      !ApiKeyMiddleware.safeEqual(provided, expected)
    ) {
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message: 'Unauthorized',
        },
        HttpStatus.UNAUTHORIZED,
      );
    }
    next();
  }

  private static safeEqual(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
  }
}
