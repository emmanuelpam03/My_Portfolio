import type { Metadata } from "next";
import { Suspense } from "react";
import { getPhotoGalleryBatch } from "@/lib/queries/public";
import { PhotoLightbox } from "@/components/photos/photo-lightbox";
import { PageEntrance } from "@/components/motion/page-entrance";

export const metadata: Metadata = {
  title: "Photography",
  description: "Emmanuel Pam’s photo gallery, from big scenes to small details.",
};

async function PublishedPhotoGallery() {
  const { photos, hasMore } = await getPhotoGalleryBatch(0);
  return <PhotoLightbox initialPhotos={photos} initialHasMore={hasMore} />;
}

export default function PhotographyPage() {
  return (
    <PageEntrance>
      <div className="lagoon-page lagoon-photos-page lagoon-section-wrap">
        <header className="lagoon-photos-heading">
          <div>
            <h1 data-enter>Look <span>twice.</span></h1>
          </div>
          <p data-enter>Big scenes, tiny details, and the occasional happy accident.</p>
        </header>
        <Suspense fallback={<div className="lagoon-empty" role="status">Loading the photo journal…</div>}>
          <PublishedPhotoGallery />
        </Suspense>
      </div>
    </PageEntrance>
  );
}
