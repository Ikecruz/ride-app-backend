/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `discounts` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `name` to the `discounts` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "discounts" ADD COLUMN     "first_stage_no_of_trips" INTEGER,
ADD COLUMN     "first_stage_percentage" INTEGER,
ADD COLUMN     "first_stage_total" INTEGER,
ADD COLUMN     "last_stage_no_of_trips" INTEGER,
ADD COLUMN     "last_stage_percentage" INTEGER,
ADD COLUMN     "last_stage_total" INTEGER,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "second_offer_total" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "discounts_name_key" ON "discounts"("name");
