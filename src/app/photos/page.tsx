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
      <div className="container-site pt-12 pb-24 md:pt-16">
        <header className="grid min-h-[360px] items-end pb-10 md:grid-cols-[1fr_360px]">
          <div>
            <p data-enter className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Field notes / Photography</p>
            <h1 data-enter className="display display-tight text-[clamp(4.5rem,12vw,10rem)] font-semibold">Outside.</h1>
          </div>
          <p data-enter className="mb-3 max-w-[360px] text-[16px] leading-7 text-secondary">
            Places, people, and details worth remembering away from the screen.
          </p>
        </header>
        <Suspense fallback={<div className="mt-12 border-y border-border py-16 text-center text-sm text-secondary" role="status">Loading the photo journal…</div>}>
          <PublishedPhotoGallery />
        </Suspense>
      </div>
    </PageEntrance>
  );
}
