import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<{
      method: string;
      url: string;
      headers: Record<string, string | undefined>;
      user?: { userId?: string };
      ip?: string;
    }>();
    const response = http.getResponse<{ statusCode: number; setHeader: (name: string, value: string) => void }>();

    const requestId = request.headers['x-request-id'] ?? randomUUID();
    const startedAt = Date.now();
    response.setHeader('x-request-id', requestId);

    return next.handle().pipe(
      tap(() => {
        this.logger.log(
          JSON.stringify({
            requestId,
            method: request.method,
            path: request.url,
            statusCode: response.statusCode,
            durationMs: Date.now() - startedAt,
            userId: request.user?.userId ?? null,
            ip: request.ip ?? null,
          }),
        );
      }),
      catchError((error: unknown) => {
        const maybeError = error as { status?: number; message?: string };
        this.logger.error(
          JSON.stringify({
            requestId,
            method: request.method,
            path: request.url,
            statusCode: maybeError.status ?? 500,
            durationMs: Date.now() - startedAt,
            userId: request.user?.userId ?? null,
            message: maybeError.message ?? 'Unhandled error',
          }),
        );
        return throwError(() => error);
      }),
    );
  }
}
