-- DropEnum and category column, add isActive
ALTER TABLE "Collection" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "Collection" DROP COLUMN "category";

DROP TYPE "CollectionCategory";
