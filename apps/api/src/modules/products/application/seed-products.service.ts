import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import type { EntityManager } from 'typeorm';

import { Product } from '../domain/product.entity';
import { CANONICAL_PRODUCTS } from './canonical-products';

export interface SeedDataSource {
  transaction<T>(
    work: (entityManager: EntityManager) => Promise<T>,
  ): Promise<T>;
}

@Injectable()
export class SeedProductsService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: SeedDataSource,
  ) {}

  async seed(): Promise<void> {
    await this.dataSource.transaction(async (entityManager) => {
      await entityManager.getRepository(Product).upsert(
        [...CANONICAL_PRODUCTS],
        {
          conflictPaths: ['sku'],
          skipUpdateIfNoValuesChanged: true,
        },
      );
    });
  }
}
