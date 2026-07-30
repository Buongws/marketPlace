import {
  keepPreviousData,
  useQuery,
} from '@tanstack/react-query';

import { getProducts } from '../api/product-api';
import { productQueryKeys } from '../api/product-query-keys';
import {
  DEFAULT_PRODUCT_QUERY,
  type ProductListQuery,
} from '../types/product';

export function useProductsQuery(
  query: ProductListQuery = DEFAULT_PRODUCT_QUERY,
) {
  return useQuery({
    queryKey: productQueryKeys.list(query),
    queryFn: () => getProducts(query),
    placeholderData: keepPreviousData,
  });
}
