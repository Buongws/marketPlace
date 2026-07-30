import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import configuration from './platform/config/configuration';
import { DatabaseModule } from './platform/database/database.module';
import { HealthModule } from './platform/health/health.module';
import { LoggingModule } from './platform/logging/logging.module';
import { SecurityModule } from './platform/security/security.module';
import { ProductModule } from './modules/products/product.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['../../.env', '.env'],
      load: [configuration],
    }),
    LoggingModule,
    DatabaseModule,
    SecurityModule,
    ProductModule,
    HealthModule,
  ],
})
export class AppModule {}
