/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `mst_categories` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "mst_categories_name_key" ON "mst_categories"("name");
