import type { Metadata } from "next";
import { getPublishedPhotos } from "@/lib/queries/public";

export const metadata: Metadata = {
  title: "Photography",
  description: "A collection of moments photographed by Emmanuel Pam.",
};

export default async function PhotographyPage() {
  const photos = await getPublishedPhotos();
  return (
    <div className="container-site pt-16 md:pt-20">
      <header className="max-w-[720px]">
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-secondary">Photography</p>
        <h1 className="editorial mt-4 text-[36px] font-semibold leading-[1.12] md:text-[48px]">
          Moments outside the code.
        </h1>
        <p className="mt-5 text-[18px] leading-7 text-secondary">
          A personal collection of places, people, and details worth remembering.
        </p>
      </header>
      {photos.length === 0 ? (
        <div className="mt-12 rounded-[12px] border border-border bg-surface px-6 py-16 text-center">
          <p className="text-base font-medium text-primary">The photo collection is being prepared</p>
          <p className="mt-2 text-sm text-secondary">Genuine photographs will appear here.</p>
        </div>
      ) : (
        <div className="mt-12 columns-1 gap-5 md:columns-2">
          {photos.map((photo) => (
            <figure key={photo.id} className="mb-5 break-inside-avoid">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt={photo.alt} className="w-full rounded-[10px] border border-border" />
              {(photo.title || photo.caption) && (
                <figcaption className="mt-3 text-[13px] text-secondary">{photo.caption || photo.title}</figcaption>
              )}
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
