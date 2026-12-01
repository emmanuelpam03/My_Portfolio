import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { countPublishedPhotos, getPublishedPhotos } from "@/lib/queries/public";
import { PhotoLightbox } from "@/components/photos/photo-lightbox";
import { PageEntrance } from "@/components/motion/page-entrance";

export const metadata: Metadata = {
  title: "Photography",
  description: "A collection of moments photographed by Emmanuel Pam.",
};

const photosPerPage = 8;

function photoPageHref(page: number) {
  return page === 1 ? "/photos" : `/photos?page=${page}`;
}

async function PublishedPhotoGallery({ searchParams }: Pick<PageProps<"/photos">, "searchParams">) {
  const [{ page: rawPage }, total] = await Promise.all([searchParams, countPublishedPhotos()]);
  const pageCount = Math.max(1, Math.ceil(total / photosPerPage));
  const requestedPage = typeof rawPage === "string" && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Math.min(Math.max(1, requestedPage), pageCount);
  const photos = await getPublishedPhotos((page - 1) * photosPerPage, photosPerPage);

  return (
    <>
      <PhotoLightbox key={page} photos={photos} />
      {pageCount > 1 && (
        <nav aria-label="Photo pages" className="my-8 flex flex-wrap items-center justify-center gap-4">
          {page > 1 && <Link href={photoPageHref(page - 1)} className="lagoon-button lagoon-button-outline">Previous page</Link>}
          <p className="text-sm text-secondary">Page {page} of {pageCount}</p>
          {page < pageCount && <Link href={photoPageHref(page + 1)} className="lagoon-button lagoon-button-outline">Next page</Link>}
        </nav>
      )}
    </>
  );
}

export default function PhotographyPage({ searchParams }: PageProps<"/photos">) {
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
          <PublishedPhotoGallery searchParams={searchParams} />
        </Suspense>
      </div>
    </PageEntrance>
  );
}
