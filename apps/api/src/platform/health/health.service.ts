import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  HealthCheckService,
  TypeOrmHealthIndicator,
  type HealthCheckResult,
} from '@nestjs/terminus';

export interface HealthResult {
  overall: 'HEALTHY';
  application: { status: 'HEALTHY' };
  database: { status: 'HEALTHY' };
  timestamp: string;
}

export interface UnhealthyComponents {
  overall: 'UNHEALTHY';
  application: { status: 'HEALTHY' };
  database: { status: 'UNHEALTHY' };
}

export function adaptTerminusResult(
  result: HealthCheckResult,
  timestamp = new Date().toISOString(),
): HealthResult | UnhealthyComponents {
  if (result.status === 'ok') {
    return {
      overall: 'HEALTHY',
      application: { status: 'HEALTHY' },
      database: { status: 'HEALTHY' },
      timestamp,
    };
  }

  return {
    overall: 'UNHEALTHY',
    application: { status: 'HEALTHY' },
    database: { status: 'UNHEALTHY' },
  };
}

@Injectable()
export class HealthService {
  constructor(
    private readonly healthCheckService: HealthCheckService,
    private readonly databaseIndicator: TypeOrmHealthIndicator,
  ) {}

  async check(): Promise<HealthResult> {
    try {
      const result = await this.healthCheckService.check([
        () =>
          Promise.resolve({
            application: { status: 'up' },
          }),
        () =>
          this.databaseIndicator.pingCheck('database', {
            timeout: 1_000,
          }),
      ]);
      const adapted = adaptTerminusResult(result);

      if (adapted.overall === 'HEALTHY') {
        return adapted;
      }
    } catch {
      throw this.databaseUnavailable();
    }

    throw this.databaseUnavailable();
  }

  private databaseUnavailable(): ServiceUnavailableException {
    return new ServiceUnavailableException({
      code: 'DATABASE_UNAVAILABLE',
      overall: 'UNHEALTHY',
      application: { status: 'HEALTHY' },
      database: { status: 'UNHEALTHY' },
    });
  }
}
