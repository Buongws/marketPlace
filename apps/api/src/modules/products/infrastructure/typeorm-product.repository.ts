import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FilterOperator,
  PaginationType,
  paginate,
  type PaginateQuery,
} from 'nestjs-paginate';
import type { Repository } from 'typeorm';

import type { ProductQuery } from '../api/dto/list-products-query.dto';
import type {
  ProductPage,
  ProductRepository,
} from '../application/product.repository';
import { Product } from '../domain/product.entity';

@Injectable()
export class TypeOrmProductRepository implements ProductRepository {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
  ) {}

  async findPage(query: ProductQuery): Promise<ProductPage> {
    const paginateQuery: PaginateQuery = {
      page: query.page,
      limit: query.limit,
      sortBy: [
        [query.sortBy.field, query.sortBy.direction],
        ['id', 'ASC'],
      ],
      ...(query.search === undefined
        ? {}
        : {
            search: query.search,
            searchBy: ['name', 'sku'],
          }),
      ...(query.status === undefined
        ? {}
        : { filter: { status: `$eq:${query.status}` } }),
      path: '/api/v1/products',
    };
    const result = await paginate(paginateQuery, this.products, {
      sortableColumns: [
        'name',
        'sku',
        'price',
        'status',
        'createdAt',
        'updatedAt',
        'id',
      ],
      searchableColumns: ['name', 'sku'],
      filterableColumns: {
        status: [FilterOperator.EQ],
      },
      defaultSortBy: [
        ['createdAt', 'DESC'],
        ['id', 'ASC'],
      ],
      defaultLimit: 20,
      maxLimit: 100,
      paginationType: PaginationType.TAKE_AND_SKIP,
    });

    return {
      products: result.data,
      totalItems: result.meta.totalItems ?? 0,
    };
  }
}
