import { ApiProperty } from '@nestjs/swagger';

export class ValidationErrorDto {
  @ApiProperty({ example: 'limit' })
  field!: string;

  @ApiProperty({ example: 'MAX_VALUE' })
  code!: string;

  @ApiProperty({ example: 'limit must not be greater than 100.' })
  message!: string;
}

export class ApiErrorDto {
  @ApiProperty({ minimum: 400, maximum: 599, example: 400 })
  statusCode!: number;

  @ApiProperty({ example: 'VALIDATION_ERROR' })
  code!: string;

  @ApiProperty({ example: 'The request is invalid.' })
  message!: string;

  @ApiProperty({ type: [ValidationErrorDto] })
  errors!: ValidationErrorDto[];

  @ApiProperty({ example: '/api/v1/products' })
  path!: string;

  @ApiProperty({ example: '4032a747-41d0-43da-a691-06bf29e651a1' })
  requestId!: string;

  @ApiProperty({ format: 'date-time' })
  timestamp!: string;
}
