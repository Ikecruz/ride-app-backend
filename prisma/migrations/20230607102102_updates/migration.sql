/*
  Warnings:

  - You are about to drop the column `used` on the `discout_users` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "ActiveType" AS ENUM ('active', 'inactive');

-- AlterTable
ALTER TABLE "discount_locations" ADD COLUMN     "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "discout_users" DROP COLUMN "used",
ADD COLUMN     "count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "trip_fare" ADD COLUMN     "discount_id" INTEGER;

-- CreateTable
CREATE TABLE "active_discount_users" (
    "used" BOOLEAN NOT NULL DEFAULT false,
    "type" "ActiveType" NOT NULL DEFAULT 'active',
    "user_id" INTEGER NOT NULL,
    "discount_id" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "active_discount_users_pkey" PRIMARY KEY ("user_id","discount_id")
);

-- CreateTable
CREATE TABLE "discount_progress" (
    "user_id" INTEGER NOT NULL,
    "discount_id" INTEGER NOT NULL,
    "first_offer_trips" INTEGER NOT NULL DEFAULT 0,
    "first_offer_complete" BOOLEAN NOT NULL DEFAULT false,
    "second_offer_paid" BOOLEAN NOT NULL DEFAULT false,
    "facebook_link" TEXT,
    "twitter_link" TEXT,
    "instagram_link" TEXT,
    "linkedin_link" TEXT,
    "last_offer_active" BOOLEAN NOT NULL DEFAULT false,
    "last_offer_trips" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "discount_progress_pkey" PRIMARY KEY ("user_id","discount_id")
);

-- AddForeignKey
ALTER TABLE "trip_fare" ADD CONSTRAINT "trip_fare_discount_id_fkey" FOREIGN KEY ("discount_id") REFERENCES "discounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "active_discount_users" ADD CONSTRAINT "active_discount_users_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "active_discount_users" ADD CONSTRAINT "active_discount_users_discount_id_fkey" FOREIGN KEY ("discount_id") REFERENCES "discounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "discount_progress" ADD CONSTRAINT "discount_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "discount_progress" ADD CONSTRAINT "discount_progress_discount_id_fkey" FOREIGN KEY ("discount_id") REFERENCES "discounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
