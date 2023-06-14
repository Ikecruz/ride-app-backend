-- CreateEnum
CREATE TYPE "SosStatus" AS ENUM ('pending', 'resolved');

-- CreateTable
CREATE TABLE "sos_options" (
    "id" SERIAL NOT NULL,
    "reason" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "sos_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sos_contacts" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "sos_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sos_reports" (
    "id" SERIAL NOT NULL,
    "trip_id" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "audio_url" TEXT,
    "status" "SosStatus" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "sos_reports_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "sos_reports" ADD CONSTRAINT "sos_reports_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;
