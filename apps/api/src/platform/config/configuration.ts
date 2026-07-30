import { registerAs } from '@nestjs/config';
import type { DataSourceOptions } from 'typeorm';

import {
  validateEnvironment,
  type EnvironmentVariables,
} from './environment.schema';

export interface ApplicationConfiguration {
  environment: EnvironmentVariables['NODE_ENV'];
  port: number;
  corsOrigins: string[];
  logLevel: EnvironmentVariables['LOG_LEVEL'];
  rateLimit: {
    ttlMilliseconds: number;
    limit: number;
  };
  database: {
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
    ssl: boolean;
  };
}

export function createApplicationConfiguration(
  input: Record<string, unknown> = process.env,
): ApplicationConfiguration {
  const environment = validateEnvironment(input);

  return {
    environment: environment.NODE_ENV,
    port: environment.API_PORT,
    corsOrigins: environment.CORS_ORIGINS.split(',').map((origin) =>
      origin.trim(),
    ),
    logLevel: environment.LOG_LEVEL,
    rateLimit: {
      ttlMilliseconds: environment.RATE_LIMIT_TTL_MS,
      limit: environment.RATE_LIMIT_LIMIT,
    },
    database: {
      host: environment.DATABASE_HOST,
      port: environment.DATABASE_PORT,
      name: environment.DATABASE_NAME,
      user: environment.DATABASE_USER,
      password: environment.DATABASE_PASSWORD,
      ssl: environment.DATABASE_SSL,
    },
  };
}

export function createDatabaseOptions(
  config: ApplicationConfiguration,
): DataSourceOptions {
  return {
    type: 'postgres',
    host: config.database.host,
    port: config.database.port,
    database: config.database.name,
    username: config.database.user,
    password: config.database.password,
    ssl: config.database.ssl,
    synchronize: false,
    migrationsRun: false,
    migrationsTransactionMode: 'all',
    entities: [`${__dirname}/../../modules/**/*.entity{.ts,.js}`],
    migrations: [`${__dirname}/../database/migrations/*{.ts,.js}`],
  };
}

export default registerAs(
  'application',
  (): ApplicationConfiguration => createApplicationConfiguration(),
);
