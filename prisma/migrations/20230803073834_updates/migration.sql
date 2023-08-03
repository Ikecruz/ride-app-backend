-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "TemplateType" ADD VALUE 'surge';
ALTER TYPE "TemplateType" ADD VALUE 'promo';
ALTER TYPE "TemplateType" ADD VALUE 'driver_discount';

-- AlterTable
ALTER TABLE "mail_templates" ADD COLUMN     "default" BOOLEAN NOT NULL DEFAULT false;
