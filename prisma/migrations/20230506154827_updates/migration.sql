-- DropForeignKey
ALTER TABLE "locations" DROP CONSTRAINT "locations_city_id_fkey";

-- AlterTable
ALTER TABLE "locations" ALTER COLUMN "city_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "locations" ADD CONSTRAINT "locations_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE SET NULL ON UPDATE CASCADE;
