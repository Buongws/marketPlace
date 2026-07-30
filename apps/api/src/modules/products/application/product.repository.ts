import type { Product } from '../domain/product.entity';
import type { ProductQuery } from '../api/dto/list-products-query.dto';

export interface ProductPage {
  products: Product[];
  totalItems: number;
}

export interface ProductRepository {
  findPage(query: ProductQuery): Promise<ProductPage>;
}

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');
