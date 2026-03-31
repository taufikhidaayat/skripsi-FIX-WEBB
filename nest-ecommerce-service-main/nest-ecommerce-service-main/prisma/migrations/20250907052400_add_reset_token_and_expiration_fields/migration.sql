/*
  Warnings:

  - A unique constraint covering the columns `[reset_token]` on the table `mst_users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "mst_users" ADD COLUMN     "reset_token" TEXT,
ADD COLUMN     "reset_token_expires_at" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "mst_users_reset_token_key" ON "mst_users"("reset_token");
