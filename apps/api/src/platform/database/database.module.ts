import { Module } from '@nestjs/common';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import configuration, {
  createDatabaseOptions,
} from '../config/configuration';

@Module({
  imports: [
    ConfigModule.forFeature(configuration),
    TypeOrmModule.forRootAsync({
      inject: [configuration.KEY],
      useFactory: (
        appConfig: ConfigType<typeof configuration>,
      ) => createDatabaseOptions(appConfig),
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
