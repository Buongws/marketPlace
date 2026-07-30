import type { Metadata } from 'next';

import { ProductList } from '@/features/products/components/product-list';

export const metadata: Metadata = {
  title: 'Products',
};

export default function ProductsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-3xl font-semibold">Products</h1>
      <ProductList />
    </main>
  );
}
