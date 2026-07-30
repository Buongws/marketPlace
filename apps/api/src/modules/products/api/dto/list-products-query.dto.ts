import { ApiPropertyOptional } from '@nestjs/swagger';

import { ProductStatus } from '../../domain/product-status';

export const PRODUCT_SORT_FIELDS = [
  'name',
  'sku',
  'price',
  'status',
  'createdAt',
  'updatedAt',
] as const;

export type ProductSortField = (typeof PRODUCT_SORT_FIELDS)[number];
export type SortDirection = 'ASC' | 'DESC';

export interface ProductQuery {
  page: number;
  limit: number;
  sortBy: {
    field: ProductSortField;
    direction: SortDirection;
  };
  search: string | undefined;
  status: ProductStatus | undefined;
}

export class ListProductsQueryDto {
  @ApiPropertyOptional({
    type: Number,
    minimum: 1,
    default: 1,
    description: 'Positive server-side page number.',
  })
  declare page?: number;

  @ApiPropertyOptional({
    type: Number,
    minimum: 1,
    maximum: 100,
    default: 20,
    description: 'Number of products per page.',
  })
  declare limit?: number;

  @ApiPropertyOptional({
    type: String,
    pattern:
      '^(name|sku|price|status|createdAt|updatedAt):(ASC|DESC)$',
    default: 'createdAt:DESC',
    example: 'name:ASC',
    description:
      'One sortable field and direction. ID ascending is appended as a stable tie-breaker.',
  })
  declare sortBy?: string;

  @ApiPropertyOptional({
    type: String,
    minLength: 1,
    maxLength: 100,
    example: 'DEMO',
    description: 'Case-insensitive product name or SKU search.',
  })
  declare search?: string;

  @ApiPropertyOptional({
    enum: ProductStatus,
    enumName: 'ProductStatus',
    description: 'Exact product status filter.',
  })
  declare status?: ProductStatus;
}
