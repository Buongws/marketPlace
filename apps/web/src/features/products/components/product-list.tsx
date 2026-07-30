"use client";

import { Alert, Button, Empty, Result, Spin } from "antd";
import { useState } from "react";

import { useProductsQuery } from "../hooks/use-products-query";
import {
  DEFAULT_PRODUCT_QUERY,
  type PaginatedProducts,
  type ProductListQuery,
  type ProductStatus,
} from "../types/product";
import { ProductFilters } from "./product-filters";
import { ProductTable } from "./product-table";

export function ProductList() {
  const [query, setQuery] = useState<ProductListQuery>(DEFAULT_PRODUCT_QUERY);
  const productsQuery = useProductsQuery(query);
  const [retainedData, setRetainedData] = useState<
    PaginatedProducts | undefined
  >(undefined);

  const displayedData = productsQuery.data ?? retainedData;

  function updateQuery(
    update: (current: ProductListQuery) => ProductListQuery,
  ) {
    if (productsQuery.data !== undefined && !productsQuery.isError) {
      setRetainedData(productsQuery.data);
    }
    setQuery(update);
  }

  if (productsQuery.isPending && displayedData === undefined) {
    return (
      <div
        aria-label="Loading products"
        className="flex min-h-72 items-center justify-center"
      >
        <Spin size="large" />
      </div>
    );
  }

  if (productsQuery.isError && displayedData === undefined) {
    return (
      <Result
        status="error"
        title="Products are unavailable"
        subTitle="Please try again when the service is available."
        extra={
          <Button
            type="primary"
            onClick={() => {
              void productsQuery.refetch();
            }}
          >
            Retry
          </Button>
        }
      />
    );
  }

  if (displayedData === undefined) {
    return null;
  }

  return (
    <div>
      <ProductFilters
        onLimitChange={(limit) =>
          updateQuery((current) => ({
            ...current,
            page: 1,
            limit,
          }))
        }
        onSearchChange={(search) =>
          updateQuery((current) => ({
            ...current,
            page: 1,
            search,
          }))
        }
        onSortChange={(sortBy) =>
          updateQuery((current) => ({
            ...current,
            page: 1,
            sortBy,
          }))
        }
        onStatusChange={(status: ProductStatus | "") =>
          updateQuery((current) => ({
            ...current,
            page: 1,
            status,
          }))
        }
        query={query}
      />
      {productsQuery.isError ? (
        <Alert
          action={
            <Button
              onClick={() => {
                void productsQuery.refetch();
              }}
              size="small"
            >
              Retry
            </Button>
          }
          className="mb-4"
          description="The last successful product page is still shown."
          showIcon
          title="Could not update products"
          type="error"
        />
      ) : null}
      {displayedData.data.length === 0 ? (
        <Empty
          description="No products found"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      ) : (
        <ProductTable
          currentPage={displayedData.meta.currentPage}
          onPageChange={(page) =>
            updateQuery((current) => ({ ...current, page }))
          }
          pageSize={displayedData.meta.pageSize}
          products={displayedData.data}
          totalItems={displayedData.meta.totalItems}
        />
      )}
    </div>
  );
}
