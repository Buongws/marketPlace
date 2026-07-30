import { Controller, Get } from '@nestjs/common';
import {
  ApiInternalServerErrorResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';

import { ApiErrorDto } from '../http/api-error.dto';
import {
  HealthService,
  type HealthResult,
} from './health.service';

class HealthyComponentDto {
  @ApiProperty({ enum: ['HEALTHY'], example: 'HEALTHY' })
  status!: 'HEALTHY';
}

class UnhealthyComponentDto {
  @ApiProperty({ enum: ['UNHEALTHY'], example: 'UNHEALTHY' })
  status!: 'UNHEALTHY';
}

class HealthResultDto {
  @ApiProperty({ enum: ['HEALTHY'], example: 'HEALTHY' })
  overall!: 'HEALTHY';

  @ApiProperty({ type: HealthyComponentDto })
  application!: HealthyComponentDto;

  @ApiProperty({ type: HealthyComponentDto })
  database!: HealthyComponentDto;

  @ApiProperty({
    format: 'date-time',
    example: '2026-07-30T00:00:00.000Z',
  })
  timestamp!: string;
}

class UnhealthyResultDto extends ApiErrorDto {
  @ApiProperty({ enum: ['UNHEALTHY'], example: 'UNHEALTHY' })
  overall!: 'UNHEALTHY';

  @ApiProperty({ type: HealthyComponentDto })
  application!: HealthyComponentDto;

  @ApiProperty({ type: UnhealthyComponentDto })
  database!: UnhealthyComponentDto;
}

@ApiTags('Health')
@ApiHeader({
  name: 'X-Request-ID',
  required: false,
  description: 'Optional safe request correlation ID.',
})
@Controller({ path: 'health', version: '1' })
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    operationId: 'getHealth',
    summary: 'Check application and PostgreSQL availability',
  })
  @ApiOkResponse({
    description: 'Application and database are healthy',
    type: HealthResultDto,
    headers: {
      'X-Request-ID': {
        description: 'Request correlation ID.',
        schema: { type: 'string' },
      },
    },
  })
  @ApiTooManyRequestsResponse({ type: ApiErrorDto })
  @ApiServiceUnavailableResponse({
    description: 'Application is running but PostgreSQL is unavailable',
    type: UnhealthyResultDto,
    headers: {
      'X-Request-ID': {
        description: 'Request correlation ID.',
        schema: { type: 'string' },
      },
    },
  })
  @ApiInternalServerErrorResponse({ type: ApiErrorDto })
  getHealth(): Promise<HealthResult> {
    return this.healthService.check();
  }
}
