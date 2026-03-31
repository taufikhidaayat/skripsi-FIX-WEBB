-- AlterTable
ALTER TABLE "mst_products" ADD COLUMN     "average_rating" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "rating_count" INTEGER DEFAULT 0;
