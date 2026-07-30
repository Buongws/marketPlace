import { ProductStatus } from '../domain/product-status';

export interface CanonicalProduct {
  sku: string;
  name: string;
  price: string;
  currency: string;
  status: ProductStatus;
}

export const CANONICAL_PRODUCTS: readonly CanonicalProduct[] = [
  {
    sku: 'TRAIN-001',
    name: 'Shipping Box Small',
    price: '4.50',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-002',
    name: 'Shipping Box Medium',
    price: '6.75',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-003',
    name: 'Shipping Box Large',
    price: '9.25',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-004',
    name: 'Padded Mailer Small',
    price: '1.25',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-005',
    name: 'Padded Mailer Large',
    price: '2.10',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-006',
    name: 'Packing Tape Clear',
    price: '3.80',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-007',
    name: 'Packing Tape Reinforced',
    price: '5.40',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-008',
    name: 'Thermal Label Roll',
    price: '14.00',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-009',
    name: 'Fragile Label Pack',
    price: '3.25',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-010',
    name: 'Packing Paper Bundle',
    price: '8.50',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-011',
    name: 'Bubble Wrap Roll',
    price: '18.75',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-012',
    name: 'Air Pillow Pack',
    price: '11.20',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-013',
    name: 'Void Fill Chips',
    price: '16.40',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-014',
    name: 'Document Pouch',
    price: '0.85',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-015',
    name: 'Pallet Wrap Clear',
    price: '21.60',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-016',
    name: 'Pallet Wrap Black',
    price: '23.10',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-017',
    name: 'Corner Protector Set',
    price: '7.90',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-018',
    name: 'Cable Tie Pack',
    price: '4.20',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-019',
    name: 'Inventory Tag Pack',
    price: '5.95',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-020',
    name: 'Barcode Label Sheet',
    price: '6.30',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-021',
    name: 'Warehouse Marker Black',
    price: '2.75',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-022',
    name: 'Warehouse Marker Red',
    price: '2.75',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-023',
    name: 'Safety Cutter',
    price: '9.80',
    currency: 'USD',
    status: ProductStatus.ACTIVE,
  },
  {
    sku: 'TRAIN-024',
    name: 'Legacy Packing Slip',
    price: '1.10',
    currency: 'USD',
    status: ProductStatus.INACTIVE,
  },
  {
    sku: 'TRAIN-025',
    name: 'Legacy Label Holder',
    price: '3.60',
    currency: 'USD',
    status: ProductStatus.INACTIVE,
  },
];
