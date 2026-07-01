-- CreateTable
CREATE TABLE "trx_search_queries" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "query" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trx_search_queries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "trx_search_queries_user_id_created_at_idx" ON "trx_search_queries"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "trx_search_queries_user_id_query_key" ON "trx_search_queries"("user_id", "query");

-- AddForeignKey
ALTER TABLE "trx_search_queries" ADD CONSTRAINT "trx_search_queries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
