/*
  Warnings:

  - You are about to drop the column `location_id` on the `discounts` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "discounts" DROP CONSTRAINT "discounts_location_id_fkey";

-- AlterTable
ALTER TABLE "discounts" DROP COLUMN "location_id";

-- CreateTable
CREATE TABLE "discount_locations" (
    "location_id" INTEGER NOT NULL,
    "discount_id" INTEGER NOT NULL,

    CONSTRAINT "discount_locations_pkey" PRIMARY KEY ("location_id","discount_id")
);

-- AddForeignKey
ALTER TABLE "discount_locations" ADD CONSTRAINT "discount_locations_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "discount_locations" ADD CONSTRAINT "discount_locations_discount_id_fkey" FOREIGN KEY ("discount_id") REFERENCES "discounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
