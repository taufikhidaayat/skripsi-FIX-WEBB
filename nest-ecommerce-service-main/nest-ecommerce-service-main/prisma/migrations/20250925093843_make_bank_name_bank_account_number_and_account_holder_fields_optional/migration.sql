-- AlterTable
ALTER TABLE "mst_bank_accounts" ALTER COLUMN "bank_name" DROP NOT NULL,
ALTER COLUMN "bank_account_number" DROP NOT NULL,
ALTER COLUMN "account_holder" DROP NOT NULL;
