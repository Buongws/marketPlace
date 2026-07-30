import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { resolveRequestId } from './request-id';
import type {
  ApiErrorDto,
  ValidationErrorDto,
} from './api-error.dto';

interface NestErrorResponse {
  message?: string | string[];
  error?: string;
  code?: string;
}

function isNestErrorResponse(value: unknown): value is NestErrorResponse {
  return typeof value === 'object' && value !== null;
}

function validationErrors(response: unknown): ValidationErrorDto[] {
  if (!isNestErrorResponse(response) || !Array.isArray(response.message)) {
    return [];
  }

  return response.message.map((message) => {
    if (typeof message !== 'string') {
      return {
        field: 'request',
        code: 'INVALID_VALUE',
        message: 'Invalid request value.',
      };
    }

    const [field, code, ...messageParts] = message.split('|');

    if (
      field === undefined ||
      code === undefined ||
      messageParts.length === 0
    ) {
      return {
        field: 'request',
        code: 'INVALID_VALUE',
        message,
      };
    }

    return {
      field,
      code,
      message: messageParts.join('|'),
    };
  });
}

function isDatabaseUnavailable(response: unknown): boolean {
  return (
    isNestErrorResponse(response) &&
    response.code === 'DATABASE_UNAVAILABLE'
  );
}

export function errorCodeForStatus(statusCode: number): string {
  if (statusCode === 400) return 'VALIDATION_ERROR';
  if (statusCode === 404) return 'NOT_FOUND';
  if (statusCode === 429) {
    return 'RATE_LIMIT_EXCEEDED';
  }
  if (statusCode === 503) {
    return 'SERVICE_UNAVAILABLE';
  }
  return 'INTERNAL_SERVER_ERROR';
}

function userMessage(statusCode: number): string {
  if (statusCode === 400) return 'The request is invalid.';
  if (statusCode === 404) {
    return 'The requested resource was not found.';
  }
  if (statusCode === 429) {
    return 'Too many requests. Try again later.';
  }
  if (statusCode === 503) {
    return 'A required service is unavailable.';
  }
  return 'An unexpected error occurred.';
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();
    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : 500;
    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : undefined;
    const databaseUnavailable =
      statusCode === 503 &&
      isDatabaseUnavailable(exceptionResponse);
    const responseRequestId = response.getHeader('X-Request-ID');
    const requestId = resolveRequestId(
      typeof responseRequestId === 'string'
        ? responseRequestId
        : request.header('X-Request-ID'),
    );
    response.setHeader('X-Request-ID', requestId);

    const body: ApiErrorDto = {
      statusCode,
      code: databaseUnavailable
        ? 'DATABASE_UNAVAILABLE'
        : errorCodeForStatus(statusCode),
      message: userMessage(statusCode),
      errors:
        statusCode === 400
          ? validationErrors(exceptionResponse)
          : [],
      path: request.path,
      requestId,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(
      databaseUnavailable
        ? {
            ...body,
            overall: 'UNHEALTHY',
            application: { status: 'HEALTHY' },
            database: { status: 'UNHEALTHY' },
          }
        : body,
    );
  }
}
