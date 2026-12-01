ALTER TABLE "Profile"
ADD COLUMN "homePortraitId" TEXT,
ADD COLUMN "homePortraitAlt" TEXT,
ADD COLUMN "aboutPortraitId" TEXT,
ADD COLUMN "aboutPortraitAlt" TEXT;

ALTER TABLE "Profile"
ADD CONSTRAINT "Profile_homePortraitId_fkey" FOREIGN KEY ("homePortraitId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE,
ADD CONSTRAINT "Profile_aboutPortraitId_fkey" FOREIGN KEY ("aboutPortraitId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
