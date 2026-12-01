"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";
import { cloudinary } from "@/lib/cloudinary";
import { signImageUpload, verifyImageUpload } from "@/lib/media/upload-image";
import type { ImageUploadReceipt } from "@/lib/media/direct-upload";

const photoFolder = "emmanuel-pam/photography";
const photoDetails = z.object({
  title: z.string().trim().min(2).max(160),
  alt: z.string().trim().min(3).max(300),
  caption: z.string().trim().max(500),
});

export async function createPhotoUploadSignature() {
  await requireAdmin();
  try {
    return { credentials: signImageUpload(photoFolder) };
  } catch {
    return { error: "Photo uploads are unavailable. Check the Cloudinary configuration." };
  }
}

export async function saveUploadedPhoto(receipt: ImageUploadReceipt, formData: FormData) {
  await requireAdmin();
  const details = photoDetails.safeParse({
    title: formData.get("title"),
    alt: formData.get("alt"),
    caption: formData.get("caption") ?? "",
  });
  if (!details.success) {
    return { error: "Use 2–160 characters for the title, 3–300 for alternative text, and up to 500 for the caption." };
  }

  try {
    const resource = await verifyImageUpload(receipt, photoFolder);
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
  } catch {
    return { error: "The image uploaded, but the photo could not be saved. Please try again." };
  }
  updateTag("published-photos");
  updateTag("about-page");
  revalidatePath("/photos");
  revalidatePath("/about");
  revalidatePath("/admin/photos");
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
  updateTag("published-photos");
  updateTag("about-page");
  revalidatePath("/photos");
  revalidatePath("/about");
  revalidatePath("/admin/photos");
}
