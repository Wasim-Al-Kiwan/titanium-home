-- Make hero slide image optional (video-only slides)
ALTER TABLE "HeroSlide" ALTER COLUMN "image" DROP NOT NULL;
