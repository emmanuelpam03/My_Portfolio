"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";
import { cloudinary } from "@/lib/cloudinary";

export async function uploadPhoto(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  const title = z.string().trim().min(2).max(160).parse(formData.get("title"));
  const alt = z.string().trim().min(3).max(300).parse(formData.get("alt"));
  const caption = z.string().trim().max(500).parse(formData.get("caption") ?? "");

  if (!(file instanceof File) || file.size === 0) throw new Error("Choose an image to upload.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const result = await new Promise<{
    public_id: string;
    secure_url: string;
    url: string;
    format?: string;
    width?: number;
    height?: number;
    bytes?: number;
  }>((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: "emmanuel-pam/photography", resource_type: "image" },
      (error, uploaded) => error ? reject(error) : resolve(uploaded as never),
    ).end(bytes);
  });

  const media = await prisma.media.create({
    data: {
      publicId: result.public_id,
      url: result.url,
      secureUrl: result.secure_url,
      format: result.format,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
      alt,
      caption,
    },
  });
  await prisma.photo.create({
    data: {
      title,
      alt,
      caption: caption || null,
      url: result.secure_url,
      mediaId: media.id,
    },
  });
  revalidatePath("/photos");
  revalidatePath("/admin/photos");
}

export async function deletePhoto(id: string) {
  await requireAdmin();
  const photo = await prisma.photo.findUnique({ where: { id }, include: { media: true } });
  if (!photo) return;
  if (photo.media?.publicId) {
    await cloudinary.uploader.destroy(photo.media.publicId);
  }
  await prisma.photo.delete({ where: { id } });
  revalidatePath("/photos");
  revalidatePath("/admin/photos");
}
