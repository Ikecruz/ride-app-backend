/*
  Warnings:

  - Added the required column `options_id` to the `sos_reports` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reporter_id` to the `sos_reports` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "sos_reports" ADD COLUMN     "options_id" INTEGER NOT NULL,
ADD COLUMN     "reporter_id" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "sos_reports" ADD CONSTRAINT "sos_reports_options_id_fkey" FOREIGN KEY ("options_id") REFERENCES "sos_options"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sos_reports" ADD CONSTRAINT "sos_reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
