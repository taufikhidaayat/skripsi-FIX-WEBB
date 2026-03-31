/*
  Warnings:

  - Added the required column `created_by` to the `mst_categories` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "mst_categories" ADD COLUMN     "created_by" TEXT NOT NULL,
ADD COLUMN     "updated_by" TEXT;
