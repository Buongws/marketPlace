import type { ProductListQuery } from '../types/product';

export const productQueryKeys = {
  all: ['products'] as const,
  lists: () => [...productQueryKeys.all, 'list'] as const,
  list: (query: ProductListQuery) =>
    [...productQueryKeys.lists(), query] as const,
};
