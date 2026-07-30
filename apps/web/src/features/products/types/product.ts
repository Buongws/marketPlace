export type ProductStatus = 'ACTIVE' | 'INACTIVE';

export interface Product {
  id: string;
  sku: string;
  name: string;
  price: string;
  currency: string;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedProducts {
  data: Product[];
  meta: PaginationMeta;
}

export interface ProductListQuery {
  page: number;
  limit: number;
  sortBy: string;
  search: string;
  status: ProductStatus | '';
}

export const DEFAULT_PRODUCT_QUERY: ProductListQuery = {
  page: 1,
  limit: 20,
  sortBy: 'createdAt:DESC',
  search: '',
  status: '',
};
