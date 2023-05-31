-- AlterTable
ALTER TABLE "user_driver_promos" ADD COLUMN     "completed_at" TIMESTAMP(3),
ALTER COLUMN "assigned_at" SET DEFAULT CURRENT_TIMESTAMP;
