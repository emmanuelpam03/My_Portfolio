import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { deletePhoto } from "@/lib/actions/photo-actions";
import { PhotoUploadForm } from "./photo-upload-form";
import { PhotoEditDialog } from "./photo-edit-dialog";

async function PhotoList() {
  await connection();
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
            <div className="flex flex-wrap items-start justify-between gap-4 p-4">
              <div className="min-w-0 break-words">
                <p className="font-medium text-primary">{photo.title}</p>
                {photo.caption && <p className="mt-1 text-sm text-secondary">{photo.caption}</p>}
              </div>
              <div className="flex shrink-0 gap-4">
                <PhotoEditDialog id={photo.id} title={photo.title} alt={photo.alt} caption={photo.caption} />
                <ConfirmDelete label="Delete" action={async () => { "use server"; await deletePhoto(photo.id); }} />
              </div>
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
      <PhotoUploadForm />
      <Suspense fallback={<PhotoListFallback />}>
        <PhotoList />
      </Suspense>
    </div>
  );
}
