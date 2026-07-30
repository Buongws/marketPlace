import { ValidationPipe, VersioningType } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import {
  DocumentBuilder,
  SwaggerModule,
  type OpenAPIObject,
} from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';

import { AppModule } from './app.module';
import configuration from './platform/config/configuration';
import { ApiExceptionFilter } from './platform/http/api-exception.filter';

export async function createApplication(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });
  const config = app.get<ConfigType<typeof configuration>>(configuration.KEY);

  app.useLogger(app.get(Logger));
  app.use(helmet({ contentSecurityPolicy: false }));
  app.enableCors({
    origin: config.corsOrigins,
    methods: ['GET', 'OPTIONS'],
    exposedHeaders: ['X-Request-ID'],
    credentials: false,
  });
  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new ApiExceptionFilter());
  app.enableShutdownHooks();

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Marketplace Order Fulfillment Training API')
    .setDescription(
      'Public product browsing and application/database health API.',
    )
    .setVersion('1.0.0')
    .addServer('http://localhost:3001', 'Local development')
    .addTag('Products')
    .addTag('Health')
    .addApiKey(
      {
        type: 'apiKey',
        in: 'header',
        name: 'X-Request-ID',
        description: 'Optional safe request correlation ID.',
      },
      'requestId',
    )
    .build();
  const documentFactory = (): OpenAPIObject => {
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    document.openapi = '3.1.0';
    return document;
  };
  SwaggerModule.setup('docs', app, documentFactory, {
    jsonDocumentUrl: 'docs-json',
    customSiteTitle:
      'Marketplace Order Fulfillment Training API',
  });

  return app;
}

async function bootstrap(): Promise<void> {
  const app = await createApplication();
  const config = app.get<ConfigType<typeof configuration>>(configuration.KEY);
  await app.listen(config.port);
}

if (require.main === module) {
  void bootstrap();
}
