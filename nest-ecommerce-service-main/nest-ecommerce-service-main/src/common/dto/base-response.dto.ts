export class BaseResponse<T> {
  message: string;
  data: T;
  total?: number;
  timestamp: string;
  status?: string;
  error?: string[] | unknown;

  constructor({
    status,
    message,
    data,
    error,
  }: {
    status?: string;
    message: string;
    data?: T;
    error?: string[] | unknown;
  }) {
    this.status = status;
    this.message = message;
    this.data = data;
    this.error = error;
  }
}
