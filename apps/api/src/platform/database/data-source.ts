import 'reflect-metadata';

import { DataSource } from 'typeorm';

import {
  createApplicationConfiguration,
  createDatabaseOptions,
} from '../config/configuration';

const dataSource = new DataSource(
  createDatabaseOptions(createApplicationConfiguration()),
);

export default dataSource;
