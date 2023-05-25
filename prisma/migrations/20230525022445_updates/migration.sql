/*
  Warnings:

  - You are about to drop the column `cash_colleted` on the `trip_fare` table. All the data in the column will be lost.
  - The `cancelledBy` column on the `trips` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Added the required column `cash_received` to the `trip_fare` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CancelledBy" AS ENUM ('driver', 'rider');

-- AlterTable
ALTER TABLE "trip_fare" DROP COLUMN "cash_colleted",
ADD COLUMN     "cash_received" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "trips" DROP COLUMN "cancelledBy",
ADD COLUMN     "cancelledBy" "CancelledBy";

-- DropEnum
DROP TYPE "CancellledBy";
