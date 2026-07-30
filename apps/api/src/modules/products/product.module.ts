import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductController } from './api/product.controller';
import { ProductQueryPipe } from './api/product-query.pipe';
import { ListProductsService } from './application/list-products.service';
import { PRODUCT_REPOSITORY } from './application/product.repository';
import { SeedProductsService } from './application/seed-products.service';
import { Product } from './domain/product.entity';
import { TypeOrmProductRepository } from './infrastructure/typeorm-product.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Product])],
  controllers: [ProductController],
  providers: [
    SeedProductsService,
    ListProductsService,
    ProductQueryPipe,
    {
      provide: PRODUCT_REPOSITORY,
      useClass: TypeOrmProductRepository,
    },
  ],
  exports: [SeedProductsService],
})
export class ProductModule {}
