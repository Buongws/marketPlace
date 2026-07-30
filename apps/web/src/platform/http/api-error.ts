import axios from 'axios';

export interface ApiValidationError {
  field: string;
  code: string;
  message: string;
}

export interface ApiError {
  statusCode: number;
  code: string;
  message: string;
  errors: ApiValidationError[];
  requestId?: string;
}

function isApiError(value: unknown): value is ApiError {
  if (typeof value !== 'object' || value === null) return false;
  return (
    'statusCode' in value &&
    typeof value.statusCode === 'number' &&
    'code' in value &&
    typeof value.code === 'string' &&
    'message' in value &&
    typeof value.message === 'string' &&
    'errors' in value &&
    Array.isArray(value.errors)
  );
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error) && isApiError(error.response?.data)) {
    return error.response.data;
  }

  return {
    statusCode: 0,
    code: 'NETWORK_ERROR',
    message: 'The service is temporarily unavailable.',
    errors: [],
  };
}
