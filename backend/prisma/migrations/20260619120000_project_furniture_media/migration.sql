-- CreateEnum
CREATE TYPE "MediaAssetType" AS ENUM ('IMAGE', 'VIDEO');

-- CreateTable
CREATE TABLE "FurnitureMedia" (
    "id" TEXT NOT NULL,
    "furnitureItemId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "type" "MediaAssetType" NOT NULL DEFAULT 'IMAGE',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "FurnitureMedia_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "ProjectImage" ADD COLUMN "type" "MediaAssetType" NOT NULL DEFAULT 'IMAGE';
ALTER TABLE "ProjectImage" ADD COLUMN "isPrimary" BOOLEAN NOT NULL DEFAULT false;

-- AddForeignKey
ALTER TABLE "FurnitureMedia" ADD CONSTRAINT "FurnitureMedia_furnitureItemId_fkey" FOREIGN KEY ("furnitureItemId") REFERENCES "FurnitureItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Migrate project coverImage to primary ProjectImage rows
INSERT INTO "ProjectImage" ("id", "projectId", "url", "type", "isPrimary", "sortOrder", "isBefore", "isAfter")
SELECT
  gen_random_uuid()::text,
  p."id",
  p."coverImage",
  'IMAGE'::"MediaAssetType",
  true,
  -1,
  false,
  false
FROM "Project" p
WHERE p."coverImage" IS NOT NULL
  AND p."coverImage" != ''
  AND NOT EXISTS (
    SELECT 1 FROM "ProjectImage" pi
    WHERE pi."projectId" = p."id" AND pi."isPrimary" = true
  );

-- Migrate furniture coverImage to FurnitureMedia
INSERT INTO "FurnitureMedia" ("id", "furnitureItemId", "url", "type", "sortOrder", "isPrimary")
SELECT
  gen_random_uuid()::text,
  f."id",
  f."coverImage",
  'IMAGE'::"MediaAssetType",
  0,
  true
FROM "FurnitureItem" f
WHERE f."coverImage" IS NOT NULL
  AND f."coverImage" != ''
  AND NOT EXISTS (
    SELECT 1 FROM "FurnitureMedia" fm
    WHERE fm."furnitureItemId" = f."id" AND fm."isPrimary" = true
  );

-- Migrate furniture gallery array items
INSERT INTO "FurnitureMedia" ("id", "furnitureItemId", "url", "type", "sortOrder", "isPrimary")
SELECT
  gen_random_uuid()::text,
  f."id",
  g.url,
  'IMAGE'::"MediaAssetType",
  g.ordinality::integer,
  false
FROM "FurnitureItem" f
CROSS JOIN LATERAL unnest(f."gallery") WITH ORDINALITY AS g(url, ordinality)
WHERE g.url IS NOT NULL
  AND g.url != ''
  AND g.url IS DISTINCT FROM f."coverImage"
  AND NOT EXISTS (
    SELECT 1 FROM "FurnitureMedia" fm
    WHERE fm."furnitureItemId" = f."id" AND fm."url" = g.url
  );
