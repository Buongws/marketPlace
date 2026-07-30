'use client';

import { Input, Select } from 'antd';
import { useState } from 'react';

import type {
  ProductListQuery,
  ProductStatus,
} from '../types/product';

interface ProductFiltersProps {
  query: ProductListQuery;
  onLimitChange: (limit: number) => void;
  onSearchChange: (search: string) => void;
  onSortChange: (sortBy: string) => void;
  onStatusChange: (status: ProductStatus | '') => void;
}

const pageSizeOptions = [10, 20, 50, 100].map((value) => ({
  value,
  label: `${String(value)} / page`,
}));

const statusOptions = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
] satisfies Array<{ value: ProductStatus; label: string }>;

const sortOptions = [
  { value: 'createdAt:DESC', label: 'Newest first' },
  { value: 'createdAt:ASC', label: 'Oldest first' },
  { value: 'name:ASC', label: 'Name A–Z' },
  { value: 'name:DESC', label: 'Name Z–A' },
  { value: 'price:ASC', label: 'Price low–high' },
  { value: 'price:DESC', label: 'Price high–low' },
];

export function ProductFilters({
  query,
  onLimitChange,
  onSearchChange,
  onSortChange,
  onStatusChange,
}: ProductFiltersProps) {
  const [search, setSearch] = useState(query.search);

  return (
    <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <Input.Search
        allowClear
        aria-label="Search products"
        enterButton="Search"
        maxLength={100}
        onChange={(event) => setSearch(event.target.value)}
        onSearch={(value) => onSearchChange(value.trim())}
        placeholder="Search name or SKU"
        value={search}
      />
      <Select<ProductStatus>
        allowClear
        aria-label="Product status"
        onChange={(value) => onStatusChange(value ?? '')}
        options={statusOptions}
        placeholder="All statuses"
        value={query.status || null}
      />
      <Select<number>
        aria-label="Products per page"
        onChange={onLimitChange}
        options={pageSizeOptions}
        value={query.limit}
      />
      <Select<string>
        aria-label="Product sort order"
        onChange={onSortChange}
        options={sortOptions}
        value={query.sortBy}
      />
    </div>
  );
}
