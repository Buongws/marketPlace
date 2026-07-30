import { ApiProperty } from '@nestjs/swagger';

import { ProductDto } from './product.dto';

export class PaginationMetaDto {
  @ApiProperty({ minimum: 1, example: 1 })
  declare currentPage: number;

  @ApiProperty({ minimum: 1, maximum: 100, example: 20 })
  declare pageSize: number;

  @ApiProperty({ minimum: 0, example: 25 })
  declare totalItems: number;

  @ApiProperty({ minimum: 0, example: 2 })
  declare totalPages: number;
}

export class PaginatedProductsDto {
  @ApiProperty({ type: [ProductDto] })
  declare data: ProductDto[];

  @ApiProperty({ type: PaginationMetaDto })
  declare meta: PaginationMetaDto;
}
