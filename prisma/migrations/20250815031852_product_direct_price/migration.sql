-- AlterTable
ALTER TABLE "product" ADD COLUMN     "compare_at_price" DECIMAL(12,2),
ADD COLUMN     "currency" CHAR(3) NOT NULL DEFAULT 'TRY',
ADD COLUMN     "price" DECIMAL(12,2) NOT NULL DEFAULT 0;
