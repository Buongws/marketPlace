import {
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';

import { ProductStatus } from '../domain/product-status';
import {
  PRODUCT_SORT_FIELDS,
  type ProductQuery,
  type ProductSortField,
} from './dto/list-products-query.dto';

const ALLOWED_QUERY_KEYS = new Set([
  'page',
  'limit',
  'sortBy',
  'search',
  'status',
]);

function invalidQuery(
  field: string,
  code: string,
  message: string,
): never {
  throw new BadRequestException({
    message: [`${field}|${code}|${message}`],
  });
}

function optionalSingleString(
  query: Record<string, unknown>,
  field: string,
): string | undefined {
  const value = query[field];

  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    return invalidQuery(
      field,
      'INVALID_TYPE',
      `${field} must be a single string value.`,
    );
  }

  return value;
}

function integerInRange(
  value: string | undefined,
  field: string,
  defaultValue: number,
  minimum: number,
  maximum?: number,
): number {
  if (value === undefined) return defaultValue;
  if (!/^\d+$/.test(value)) {
    return invalidQuery(
      field,
      'INVALID_INTEGER',
      `${field} must be a whole number.`,
    );
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < minimum) {
    return invalidQuery(
      field,
      'MIN_VALUE',
      `${field} must not be less than ${String(minimum)}.`,
    );
  }
  if (maximum !== undefined && parsed > maximum) {
    return invalidQuery(
      field,
      'MAX_VALUE',
      `${field} must not be greater than ${String(maximum)}.`,
    );
  }

  return parsed;
}

function parseSort(
  value: string | undefined,
): ProductQuery['sortBy'] {
  const sortBy = value ?? 'createdAt:DESC';
  const [field, direction, extra] = sortBy.split(':');

  if (
    extra !== undefined ||
    !isProductSortField(field) ||
    (direction !== 'ASC' && direction !== 'DESC')
  ) {
    return invalidQuery(
      'sortBy',
      'INVALID_FORMAT',
      'sortBy must use an allowed field followed by ASC or DESC.',
    );
  }

  return {
    field,
    direction,
  };
}

function isProductSortField(
  value: string | undefined,
): value is ProductSortField {
  return PRODUCT_SORT_FIELDS.some((candidate) => candidate === value);
}

function parseSearch(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const search = value.trim();

  if (search.length === 0) {
    return invalidQuery(
      'search',
      'MIN_LENGTH',
      'search must not be empty.',
    );
  }
  if (search.length > 100) {
    return invalidQuery(
      'search',
      'MAX_LENGTH',
      'search must not be longer than 100 characters.',
    );
  }

  return search;
}

function parseStatus(
  value: string | undefined,
): ProductStatus | undefined {
  if (value === undefined) return undefined;
  if (value === 'ACTIVE') return ProductStatus.ACTIVE;
  if (value === 'INACTIVE') return ProductStatus.INACTIVE;

  return invalidQuery(
    'status',
    'INVALID_ENUM',
    'status must be ACTIVE or INACTIVE.',
  );
}

@Injectable()
export class ProductQueryPipe
  implements PipeTransform<Record<string, unknown>, ProductQuery>
{
  transform(query: Record<string, unknown>): ProductQuery {
    for (const key of Object.keys(query)) {
      if (!ALLOWED_QUERY_KEYS.has(key)) {
        return invalidQuery(
          key,
          'UNKNOWN_FIELD',
          `${key} is not an accepted query parameter.`,
        );
      }
    }

    return {
      page: integerInRange(
        optionalSingleString(query, 'page'),
        'page',
        1,
        1,
      ),
      limit: integerInRange(
        optionalSingleString(query, 'limit'),
        'limit',
        20,
        1,
        100,
      ),
      sortBy: parseSort(optionalSingleString(query, 'sortBy')),
      search: parseSearch(optionalSingleString(query, 'search')),
      status: parseStatus(optionalSingleString(query, 'status')),
    };
  }
}
