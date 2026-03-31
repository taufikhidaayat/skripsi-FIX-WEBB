/*
  Warnings:

  - Made the column `address` on table `mst_users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `birth_date` on table `mst_users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `gender` on table `mst_users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `last_login_at` on table `mst_users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `phone` on table `mst_users` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "mst_users" ALTER COLUMN "address" SET NOT NULL,
ALTER COLUMN "birth_date" SET NOT NULL,
ALTER COLUMN "gender" SET NOT NULL,
ALTER COLUMN "last_login_at" SET NOT NULL,
ALTER COLUMN "phone" SET NOT NULL;
