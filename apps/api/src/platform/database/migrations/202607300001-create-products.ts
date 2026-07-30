import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProducts2026073000010 implements MigrationInterface {
  name = 'CreateProducts2026073000010';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "product_status" AS ENUM ('ACTIVE', 'INACTIVE')
    `);
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "sku" varchar(64) NOT NULL,
        "name" varchar(200) NOT NULL,
        "price" numeric(12,2) NOT NULL,
        "currency" char(3) NOT NULL,
        "status" "product_status" NOT NULL DEFAULT 'ACTIVE',
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_products_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_products_sku" UNIQUE ("sku"),
        CONSTRAINT "CHK_products_price_non_negative" CHECK ("price" >= 0),
        CONSTRAINT "CHK_products_currency_format"
          CHECK ("currency" ~ '^[A-Z]{3}$')
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_products_created_at_id"
      ON "products" ("created_at" DESC, "id" ASC)
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_products_status_created_at_id"
      ON "products" ("status", "created_at" DESC, "id" ASC)
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_products_lower_name" ON "products" (lower("name"))
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_products_lower_sku" ON "products" (lower("sku"))
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "products"');
    await queryRunner.query('DROP TYPE "product_status"');
  }
}
