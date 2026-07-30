import { Table, Tag, Typography, type TableProps } from 'antd';

import type { Product } from '../types/product';

const columns: NonNullable<TableProps<Product>['columns']> = [
  {
    title: 'SKU',
    dataIndex: 'sku',
    key: 'sku',
  },
  {
    title: 'Product',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Price',
    key: 'price',
    render: (_, product) => `${product.currency} ${product.price}`,
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    render: (status: Product['status']) => (
      <Tag color={status === 'ACTIVE' ? 'green' : 'default'}>
        {status}
      </Tag>
    ),
  },
];

interface ProductTableProps {
  currentPage: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  products: Product[];
  totalItems: number;
}

export function ProductTable({
  currentPage,
  onPageChange,
  pageSize,
  products,
  totalItems,
}: ProductTableProps) {
  return (
    <div className="min-w-0">
      <Table<Product>
        columns={columns}
        dataSource={products}
        pagination={{
          current: currentPage,
          pageSize,
          total: totalItems,
          showSizeChanger: false,
          onChange: onPageChange,
        }}
        rowKey="id"
        scroll={{ x: 720 }}
      />
      <Typography.Text className="mt-4 block text-right">
        {totalItems} products
      </Typography.Text>
    </div>
  );
}
