import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = isHttpException
      ? exception.getResponse()
      : 'Internal server error';

    let message: string | string[] = 'Unexpected error';
    let code = 'INTERNAL_ERROR';
    let details: unknown = undefined;

    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
      code = this.codeFromStatus(status);
    } else if (typeof exceptionResponse === 'object' && exceptionResponse) {
      const payload = exceptionResponse as Record<string, unknown>;
      if (typeof payload.message === 'string' || Array.isArray(payload.message)) {
        message = payload.message;
      }
      if (typeof payload.error === 'string') {
        code = payload.error.toUpperCase().replace(/\s+/g, '_');
      } else {
        code = this.codeFromStatus(status);
      }
      if (payload.details !== undefined) {
        details = payload.details;
      }
    }

    response.status(status).json({
      success: false,
      error: {
        code,
        message,
        details,
      },
      timestamp: new Date().toISOString(),
      path: request.url,
      statusCode: status,
    });
  }

  private codeFromStatus(status: number) {
    if (status === HttpStatus.BAD_REQUEST) return 'BAD_REQUEST';
    if (status === HttpStatus.UNAUTHORIZED) return 'UNAUTHORIZED';
    if (status === HttpStatus.FORBIDDEN) return 'FORBIDDEN';
    if (status === HttpStatus.NOT_FOUND) return 'NOT_FOUND';
    if (status === HttpStatus.TOO_MANY_REQUESTS) return 'TOO_MANY_REQUESTS';
    return 'HTTP_ERROR';
  }
}
