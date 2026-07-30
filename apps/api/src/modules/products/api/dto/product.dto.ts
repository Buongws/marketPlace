import { ApiProperty } from '@nestjs/swagger';

import type { Product } from '../../domain/product.entity';
import { ProductStatus } from '../../domain/product-status';

export class ProductDto {
  @ApiProperty({ format: 'uuid' })
  declare id: string;

  @ApiProperty({
    minLength: 1,
    maxLength: 64,
    pattern: '^[A-Z0-9][A-Z0-9._-]*$',
  })
  declare sku: string;

  @ApiProperty({ minLength: 1, maxLength: 200 })
  declare name: string;

  @ApiProperty({
    type: String,
    pattern: '^\\d{1,10}\\.\\d{2}$',
    example: '12.50',
  })
  declare price: string;

  @ApiProperty({ pattern: '^[A-Z]{3}$', example: 'USD' })
  declare currency: string;

  @ApiProperty({ enum: ProductStatus, enumName: 'ProductStatus' })
  declare status: ProductStatus;

  @ApiProperty({ format: 'date-time' })
  declare createdAt: string;

  @ApiProperty({ format: 'date-time' })
  declare updatedAt: string;

  static fromEntity(product: Product): ProductDto {
    return {
      id: product.id,
      sku: product.sku,
      name: product.name,
      price: product.price,
      currency: product.currency,
      status: product.status,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    };
  }
}
