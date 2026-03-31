-- CreateTable
CREATE TABLE "mst_bank_accounts" (
    "id" UUID NOT NULL,
    "bank_name" TEXT NOT NULL,
    "bank_account_number" TEXT NOT NULL,
    "account_holder" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "qris_media_id" UUID,

    CONSTRAINT "mst_bank_accounts_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "mst_bank_accounts" ADD CONSTRAINT "mst_bank_accounts_qris_media_id_fkey" FOREIGN KEY ("qris_media_id") REFERENCES "mst_media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
