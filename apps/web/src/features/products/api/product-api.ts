import { axiosClient } from '@/platform/http/axios-client';

import type {
  PaginatedProducts,
  ProductListQuery,
} from '../types/product';

export async function getProducts(
  query: ProductListQuery,
): Promise<PaginatedProducts> {
  const response = await axiosClient.get<PaginatedProducts>('/products', {
    params: {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      ...(query.search ? { search: query.search } : {}),
      ...(query.status ? { status: query.status } : {}),
    },
  });

  return response.data;
}
