import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

const SAFE_REQUEST_ID = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/;

export function isSafeRequestId(value: unknown): value is string {
  return typeof value === 'string' && SAFE_REQUEST_ID.test(value);
}

export function resolveRequestId(value: unknown): string {
  return isSafeRequestId(value) ? value : randomUUID();
}

export function generateRequestId(
  request: IncomingMessage,
  response: ServerResponse,
): string {
  const requestId = resolveRequestId(request.headers['x-request-id']);
  response.setHeader('X-Request-ID', requestId);
  return requestId;
}
