import { Module } from '@nestjs/common';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';

import configuration from '../config/configuration';
import { generateRequestId } from '../http/request-id';

export const REDACTED_LOG_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.body.password',
  'req.body.databasePassword',
  'req.body.token',
  'req.body.accessToken',
  'req.body.refreshToken',
  'req.body.cardNumber',
  'req.body.cvv',
  'res.headers["set-cookie"]',
] as const;

@Module({
  imports: [
    ConfigModule.forFeature(configuration),
    LoggerModule.forRootAsync({
      inject: [configuration.KEY],
      useFactory: (config: ConfigType<typeof configuration>) => ({
        pinoHttp: {
          level: config.logLevel,
          genReqId: generateRequestId,
          redact: {
            paths: [...REDACTED_LOG_PATHS],
            censor: '[REDACTED]',
          },
        },
      }),
    }),
  ],
  exports: [LoggerModule],
})
export class LoggingModule {}
