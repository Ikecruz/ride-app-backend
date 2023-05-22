-- AlterTable
ALTER TABLE "vehicles" ADD COLUMN     "inspected_by_id" INTEGER,
ADD COLUMN     "physical_verification" "Verification" NOT NULL DEFAULT 'pending';

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_inspected_by_id_fkey" FOREIGN KEY ("inspected_by_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
