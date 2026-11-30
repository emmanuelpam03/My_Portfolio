-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "coverMediaId" TEXT;

-- CreateTable
CREATE TABLE "ProjectImage" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "alt" TEXT,
    "caption" TEXT,

    CONSTRAINT "ProjectImage_pkey" PRIMARY KEY ("id")
);

-- Preserve existing project-to-media assignments with their shared image metadata.
INSERT INTO "ProjectImage" ("id", "projectId", "mediaId", "position", "alt", "caption")
SELECT
    'legacy-' || md5(link."B" || ':' || link."A"),
    link."B",
    link."A",
    (ROW_NUMBER() OVER (PARTITION BY link."B" ORDER BY link."A") - 1)::INTEGER,
    media."alt",
    media."caption"
FROM "_MediaToProject" AS link
JOIN "Media" AS media ON media."id" = link."A";

-- Promote an existing project image to the cover for projects that do not yet have one.
WITH first_gallery_image AS (
    SELECT DISTINCT ON (link."B")
        link."B" AS "projectId",
        link."A" AS "mediaId"
    FROM "_MediaToProject" AS link
    ORDER BY link."B", link."A"
)
UPDATE "Project" AS project
SET
    "coverMediaId" = gallery."mediaId",
    "coverUrl" = media."secureUrl",
    "coverAlt" = COALESCE(project."coverAlt", media."alt")
FROM first_gallery_image AS gallery
JOIN "Media" AS media ON media."id" = gallery."mediaId"
WHERE project."id" = gallery."projectId"
    AND project."coverUrl" IS NULL
    AND project."coverMediaId" IS NULL;

-- Keep legacy projects without an image as drafts until an administrator adds a real cover.
UPDATE "Project"
SET "published" = FALSE, "publishedAt" = NULL
WHERE "published" = TRUE AND "coverUrl" IS NULL;

-- CreateIndex
CREATE INDEX "ProjectImage_projectId_position_idx" ON "ProjectImage"("projectId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectImage_projectId_mediaId_key" ON "ProjectImage"("projectId", "mediaId");

-- CreateIndex
CREATE INDEX "Project_coverMediaId_idx" ON "Project"("coverMediaId");

-- DropForeignKey
ALTER TABLE "_MediaToProject" DROP CONSTRAINT "_MediaToProject_A_fkey";

-- DropForeignKey
ALTER TABLE "_MediaToProject" DROP CONSTRAINT "_MediaToProject_B_fkey";

-- DropTable
DROP TABLE "_MediaToProject";

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectImage" ADD CONSTRAINT "ProjectImage_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectImage" ADD CONSTRAINT "ProjectImage_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Enforce that published projects always have a cover image.
ALTER TABLE "Project" ADD CONSTRAINT "Project_published_cover_required" CHECK (NOT "published" OR "coverUrl" IS NOT NULL);
