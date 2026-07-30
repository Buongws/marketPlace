import dataSource from '../src/platform/database/data-source';
import { SeedProductsService } from '../src/modules/products/application/seed-products.service';

async function seed(): Promise<void> {
  try {
    await dataSource.initialize();
    await new SeedProductsService(dataSource).seed();
  } finally {
    if (dataSource.isInitialized) await dataSource.destroy();
  }
}

void seed().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : 'Unknown seed failure';
  process.stderr.write(`Database seed failed: ${message}\n`);
  process.exitCode = 1;
});
