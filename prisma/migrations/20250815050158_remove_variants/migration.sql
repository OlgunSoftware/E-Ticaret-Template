/*
  Warnings:

  - You are about to drop the `inventory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `product_variant` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `stock_movement` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `variant_attribute_value` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "inventory" DROP CONSTRAINT "inventory_variant_id_fkey";

-- DropForeignKey
ALTER TABLE "product_event" DROP CONSTRAINT "product_event_variant_id_fkey";

-- DropForeignKey
ALTER TABLE "product_image" DROP CONSTRAINT "product_image_variant_id_fkey";

-- DropForeignKey
ALTER TABLE "product_variant" DROP CONSTRAINT "product_variant_product_id_fkey";

-- DropForeignKey
ALTER TABLE "stock_movement" DROP CONSTRAINT "stock_movement_variant_id_fkey";

-- DropForeignKey
ALTER TABLE "variant_attribute_value" DROP CONSTRAINT "variant_attribute_value_attribute_value_id_fkey";

-- DropForeignKey
ALTER TABLE "variant_attribute_value" DROP CONSTRAINT "variant_attribute_value_variant_id_fkey";

-- DropTable
DROP TABLE "inventory";

-- DropTable
DROP TABLE "product_variant";

-- DropTable
DROP TABLE "stock_movement";

-- DropTable
DROP TABLE "variant_attribute_value";
