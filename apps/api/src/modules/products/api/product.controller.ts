import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiHeader,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';

import { ApiErrorDto } from '../../../platform/http/api-error.dto';
import { ListProductsService } from '../application/list-products.service';
import { ProductStatus } from '../domain/product-status';
import type { ProductQuery } from './dto/list-products-query.dto';
import { PaginatedProductsDto } from './dto/paginated-products.dto';
import { ProductQueryPipe } from './product-query.pipe';

@ApiTags('Products')
@ApiHeader({
  name: 'X-Request-ID',
  required: false,
  description: 'Optional safe request correlation ID.',
})
@Controller({ path: 'products', version: '1' })
export class ProductController {
  constructor(
    private readonly listProductsService: ListProductsService,
  ) {}

  @Get()
  @ApiOperation({
    operationId: 'listProducts',
    summary: 'List persisted products',
    description:
      'Returns a deterministic server-side page. Search matches product name or SKU case-insensitively. Only documented query parameters are accepted. Each response reflects currently committed matching data for that request; separate requests do not share a pagination snapshot.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    minimum: 1,
    default: 1,
    description: 'Positive server-side page number.',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    minimum: 1,
    maximum: 100,
    default: 20,
    description: 'Number of products per page.',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    type: String,
    pattern:
      '^(name|sku|price|status|createdAt|updatedAt):(ASC|DESC)$',
    default: 'createdAt:DESC',
    example: 'name:ASC',
    description:
      'One sortable field and direction. ID ascending is appended as a stable tie-breaker.',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    minLength: 1,
    maxLength: 100,
    example: 'DEMO',
    description: 'Case-insensitive product name or SKU search.',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ProductStatus,
    enumName: 'ProductStatus',
    description: 'Exact product status filter.',
  })
  @ApiOkResponse({
    description: 'Product page',
    type: PaginatedProductsDto,
    headers: {
      'X-Request-ID': {
        description: 'Request correlation ID.',
        schema: { type: 'string' },
      },
    },
  })
  @ApiBadRequestResponse({
    description:
      'Query validation failed or an unknown query parameter was supplied',
    type: ApiErrorDto,
    headers: {
      'X-Request-ID': {
        description: 'Request correlation ID.',
        schema: { type: 'string' },
      },
    },
  })
  @ApiTooManyRequestsResponse({
    description: 'Global request rate limit exceeded',
    type: ApiErrorDto,
    headers: {
      'X-Request-ID': {
        description: 'Request correlation ID.',
        schema: { type: 'string' },
      },
    },
  })
  @ApiInternalServerErrorResponse({
    description: 'Unexpected server error',
    type: ApiErrorDto,
    headers: {
      'X-Request-ID': {
        description: 'Request correlation ID.',
        schema: { type: 'string' },
      },
    },
  })
  list(
    @Query(ProductQueryPipe) query: ProductQuery,
  ): Promise<PaginatedProductsDto> {
    return this.listProductsService.execute(query);
  }
}
