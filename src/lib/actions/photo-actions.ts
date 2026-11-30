"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";
import { cloudinary } from "@/lib/cloudinary";
import { uploadImageToMedia } from "@/lib/media/upload-image";

export async function uploadPhoto(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  const title = z.string().trim().min(2).max(160).parse(formData.get("title"));
  const alt = z.string().trim().min(3).max(300).parse(formData.get("alt"));
  const caption = z.string().trim().max(500).parse(formData.get("caption") ?? "");

  if (!(file instanceof File) || file.size === 0) throw new Error("Choose an image to upload.");
  const media = await uploadImageToMedia(file, "emmanuel-pam/photography", { alt, caption });
  await prisma.photo.create({
    data: {
      title,
      alt,
      caption: caption || null,
      url: media.secureUrl,
      mediaId: media.id,
    },
  });
  updateTag("published-photos");
  updateTag("about-page");
  revalidatePath("/photos");
  revalidatePath("/about");
  revalidatePath("/admin/photos");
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
