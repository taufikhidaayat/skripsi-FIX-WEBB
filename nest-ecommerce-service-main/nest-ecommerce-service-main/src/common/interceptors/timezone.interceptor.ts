import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DateTime } from 'luxon';

@Injectable()
export class TimezoneInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        return this.convertDates(data);
      }),
    );
  }

  private convertDates(data: any) {
    const timeZone = 'Asia/Jakarta';

    if (data && data.data) {
      if (Array.isArray(data.data)) {
        data.data = data.data.map((item) => this.convertDates(item));
      } else {
        data.data = this.convertDates(data.data);
      }
    }

    for (const key in data) {
      if (data[key] instanceof Date) {
        data[key] = DateTime.fromJSDate(data[key]).setZone(timeZone).toISO();
      }
    }

    return data;
  }
}
