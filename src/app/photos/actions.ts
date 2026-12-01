"use server";

import { getPhotoGalleryBatch } from "@/lib/queries/public";

export async function loadMorePhotos(offset: number) {
  if (!Number.isInteger(offset) || offset <= 0 || offset > 2147483647) {
    throw new Error("Invalid gallery offset.");
  }
  return getPhotoGalleryBatch(offset);
}
