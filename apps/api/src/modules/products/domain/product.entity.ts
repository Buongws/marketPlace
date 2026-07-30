import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ProductStatus } from './product-status';

@Entity({ name: 'products' })
@Check('CHK_products_price_non_negative', '"price" >= 0')
@Check('CHK_products_currency_format', `"currency" ~ '^[A-Z]{3}$'`)
@Index('IDX_products_created_at_id', ['createdAt', 'id'])
@Index('IDX_products_status_created_at_id', [
  'status',
  'createdAt',
  'id',
])
export class Product {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_products_id',
  })
  declare id: string;

  @Column({ type: 'varchar', length: 64, unique: true })
  declare sku: string;

  @Column({ type: 'varchar', length: 200 })
  declare name: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  declare price: string;

  @Column({ type: 'char', length: 3 })
  declare currency: string;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    enumName: 'product_status',
  })
  declare status: ProductStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  declare createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  declare updatedAt: Date;
}
