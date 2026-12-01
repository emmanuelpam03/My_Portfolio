"use server";

import { revalidatePath, updateTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";
import { cloudinary } from "@/lib/cloudinary";
import { signImageUpload, verifyImageUpload } from "@/lib/media/upload-image";
import type { ImageUploadReceipt } from "@/lib/media/direct-upload";
import { readPhotoDetails } from "@/lib/media/photo-details";

const photoFolder = "emmanuel-pam/photography";

function refreshPhotoPages() {
  updateTag("published-photos");
  updateTag("about-page");
  revalidatePath("/photos");
  revalidatePath("/about");
  revalidatePath("/admin/photos");
}

export async function createPhotoUploadSignature() {
  await requireAdmin();
  try {
    return { credentials: signImageUpload(photoFolder) };
  } catch {
    console.error("Photo upload signing failed. Check the Cloudinary environment variables.");
    return { error: "Photo uploads are unavailable. Check the Cloudinary configuration." };
  }
}

export async function saveUploadedPhoto(receipt: ImageUploadReceipt, formData: FormData) {
  await requireAdmin();
  const details = readPhotoDetails(formData);
  if (!details.success) {
    return { error: details.error.issues[0].message };
  }

  let resource;
  try {
    resource = await verifyImageUpload(receipt, photoFolder);
  } catch (error) {
    console.error("Cloudinary photo verification failed.", {
      httpStatus: typeof error === "object" && error !== null && "http_code" in error && typeof error.http_code === "number"
        ? error.http_code
        : undefined,
    });
    return { error: "The photo reached Cloudinary, but the site could not verify it. Try again to recheck the upload." };
  }

  try {
    const { title, alt, caption } = details.data;
    await prisma.$transaction(async (transaction) => {
      const media = await transaction.media.upsert({
        where: { publicId: resource.public_id },
        create: {
          publicId: resource.public_id,
          url: resource.url,
          secureUrl: resource.secure_url,
          format: resource.format,
          width: resource.width,
          height: resource.height,
          bytes: resource.bytes,
          alt,
          caption: caption || null,
        },
        update: {},
      });
      await transaction.photo.upsert({
        where: { id: media.id },
        create: { id: media.id, title, alt, caption: caption || null, url: media.secureUrl, mediaId: media.id },
        update: {},
      });
    });
  } catch (error) {
    console.error("Saving the verified photo failed.", {
      code: typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
        ? error.code
        : undefined,
    });
    return { error: "The photo uploaded and was verified, but the site could not save it to the gallery. Try again to save it." };
  }
  refreshPhotoPages();
  return { success: true };
}

export async function updatePhoto(id: string, formData: FormData) {
  await requireAdmin();
  const details = readPhotoDetails(formData);
  if (!details.success) return { error: details.error.issues[0].message };

  const { title, alt, caption } = details.data;
  const result = await prisma.photo.updateMany({
    where: { id },
    data: { title, alt, caption: caption || null },
  });
  if (result.count === 0) return { error: "This photo is no longer in the gallery." };

  refreshPhotoPages();
  return { success: true };
}

export async function deletePhoto(id: string) {
  await requireAdmin();
  const photo = await prisma.photo.findUnique({ where: { id }, include: { media: true } });
  if (!photo) return;
  const mediaUsage = photo.media
    ? await prisma.media.findUnique({
        where: { id: photo.media.id },
        select: {
          _count: {
            select: {
              photos: true,
              projectCovers: true,
              projectImages: true,
              experiences: true,
              homePortraits: true,
              aboutPortraits: true,
            },
          },
        },
      })
    : null;
  const isShared = mediaUsage
    ? Object.values(mediaUsage._count).reduce((total, count) => total + count, 0) > 1
    : false;
  if (photo.media?.publicId && !isShared) {
    await cloudinary.uploader.destroy(photo.media.publicId);
  }
  await prisma.photo.delete({ where: { id } });
  refreshPhotoPages();
}
