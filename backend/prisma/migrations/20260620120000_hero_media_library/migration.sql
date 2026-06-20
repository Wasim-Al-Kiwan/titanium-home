-- AlterTable
ALTER TABLE "Media" ADD COLUMN "width" INTEGER,
ADD COLUMN "height" INTEGER;

-- AlterTable
ALTER TABLE "HeroSlide" ADD COLUMN "imageMediaId" TEXT,
ADD COLUMN "videoMediaId" TEXT,
ADD COLUMN "ctaUrl" TEXT;

-- AlterTable
ALTER TABLE "HeroSlideTranslation" ADD COLUMN "description" TEXT;

-- AddForeignKey
ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_imageMediaId_fkey" FOREIGN KEY ("imageMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_videoMediaId_fkey" FOREIGN KEY ("videoMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
