-- AlterTable
ALTER TABLE "bank_accounts" ADD COLUMN     "approved_by_id" INTEGER,
ADD COLUMN     "verification" "Verification" NOT NULL DEFAULT 'pending';

-- AlterTable
ALTER TABLE "liscenses" ADD COLUMN     "approved_by_id" INTEGER;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "approved_by_id" INTEGER,
ADD COLUMN     "verification" "Verification" NOT NULL DEFAULT 'pending',
ALTER COLUMN "is_active" SET DEFAULT true;

-- AlterTable
ALTER TABLE "vehicles" ADD COLUMN     "approved_by_id" INTEGER;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "liscenses" ADD CONSTRAINT "liscenses_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
