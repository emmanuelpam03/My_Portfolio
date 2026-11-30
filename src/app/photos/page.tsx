import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublishedPhotos } from "@/lib/queries/public";
import { PhotoLightbox } from "@/components/photos/photo-lightbox";
import { PageEntrance } from "@/components/motion/page-entrance";

export const metadata: Metadata = {
  title: "Photography",
  description: "A collection of moments photographed by Emmanuel Pam.",
};

async function PublishedPhotoGallery() {
  const photos = await getPublishedPhotos();
  return <PhotoLightbox photos={photos} />;
}

export default function PhotographyPage() {
  return (
    <PageEntrance>
      <div className="lagoon-page lagoon-photos-page lagoon-section-wrap">
        <header className="lagoon-photos-heading">
          <div>
            <h1 data-enter>Life, <span>offline.</span></h1>
          </div>
          <p data-enter>No code in here. Just the places, people and moments that fill my days.</p>
        </header>
        <Suspense fallback={<div className="lagoon-empty" role="status">Loading the photo journal…</div>}>
          <PublishedPhotoGallery />
        </Suspense>
      </div>
    </PageEntrance>
  );
}
