import {
  HttpException,
  HttpStatus,
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { STATUS_FAILURE } from '../constants/status.constant';

@Injectable()
export class ApiKeyMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const apiKey = req.headers['x-api-key'];

    if (apiKey !== process.env.API_KEY) {
      throw new HttpException(
        {
          status: STATUS_FAILURE,
          message: 'Invalid API key',
        },
        HttpStatus.UNAUTHORIZED,
      );
    }
    next();
  }
}
