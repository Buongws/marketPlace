import { Module } from '@nestjs/common';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import {
  ThrottlerGuard,
  ThrottlerModule,
} from '@nestjs/throttler';

import configuration from '../config/configuration';

@Module({
  imports: [
    ConfigModule.forFeature(configuration),
    ThrottlerModule.forRootAsync({
      inject: [configuration.KEY],
      useFactory: (config: ConfigType<typeof configuration>) => ({
        throttlers: [
          {
            ttl: config.rateLimit.ttlMilliseconds,
            limit: config.rateLimit.limit,
          },
        ],
      }),
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class SecurityModule {}
