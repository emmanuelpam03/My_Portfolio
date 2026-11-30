import { Suspense } from "react";
import { prisma } from "@/lib/db/prisma";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { deletePhoto, uploadPhoto } from "@/lib/actions/photo-actions";

async function PhotoList() {
  const photos = await prisma.photo.findMany({ orderBy: { position: "asc" } });

  return (
    photos.length === 0 ? (
      <div className="mt-8 rounded-[14px] border border-border bg-surface px-6 py-12 text-center text-sm text-secondary">
        No photographs uploaded yet.
      </div>
    ) : (
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {photos.map((photo) => (
          <article key={photo.id} className="overflow-hidden rounded-[12px] border border-border bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt={photo.alt} className="aspect-[4/3] w-full object-cover" />
            <div className="flex items-start justify-between gap-4 p-4">
              <div>
                <p className="font-medium text-primary">{photo.title}</p>
                {photo.caption && <p className="mt-1 text-sm text-secondary">{photo.caption}</p>}
              </div>
              <ConfirmDelete label="Delete" action={async () => { "use server"; await deletePhoto(photo.id); }} />
            </div>
          </article>
        ))}
      </div>
    )
  );
}

function PhotoListFallback() {
  return (
    <div className="mt-8 rounded-[12px] border border-border bg-surface px-5 py-8 text-sm text-secondary" role="status" aria-busy="true">
      Loading photographs...
    </div>
  );
}

export default function AdminPhotosPage() {
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Photography</h1>
      <p className="mt-2 text-sm text-secondary">Upload genuine photographs and maintain accessible captions.</p>
      <form action={uploadPhoto} className="mt-8 grid gap-5 rounded-[14px] border border-border bg-surface p-5 md:grid-cols-2">
        <label className="text-sm font-medium text-primary md:col-span-2">
          Image
          <input name="file" type="file" accept="image/jpeg,image/png,image/webp" required className="mt-2 block w-full text-sm" />
        </label>
        <label className="text-sm font-medium text-primary">
          Title
          <input name="title" required className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
        <label className="text-sm font-medium text-primary">
          Alternative text
          <input name="alt" required className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
        <label className="text-sm font-medium text-primary md:col-span-2">
          Caption
          <textarea name="caption" rows={3} className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-3 text-sm" />
        </label>
        <button type="submit" className="h-11 w-fit rounded-lg bg-accent px-5 text-sm font-medium text-[var(--accent-foreground)]">Upload photo</button>
      </form>
      <Suspense fallback={<PhotoListFallback />}>
        <PhotoList />
      </Suspense>
    </div>
  );
}
