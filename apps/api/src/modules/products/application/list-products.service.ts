import { Inject, Injectable } from '@nestjs/common';

import {
  PaginatedProductsDto,
  type PaginationMetaDto,
} from '../api/dto/paginated-products.dto';
import type { ProductQuery } from '../api/dto/list-products-query.dto';
import { ProductDto } from '../api/dto/product.dto';
import {
  PRODUCT_REPOSITORY,
  type ProductRepository,
} from './product.repository';

@Injectable()
export class ListProductsService {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly products: ProductRepository,
  ) {}

  async execute(query: ProductQuery): Promise<PaginatedProductsDto> {
    const result = await this.products.findPage(query);
    const meta: PaginationMetaDto = {
      currentPage: query.page,
      pageSize: query.limit,
      totalItems: result.totalItems,
      totalPages: Math.ceil(result.totalItems / query.limit),
    };

    return {
      data: result.products.map((product) =>
        ProductDto.fromEntity(product),
      ),
      meta,
    };
  }
}
