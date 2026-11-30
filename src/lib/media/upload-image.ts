import "server-only";

import type { UploadApiResponse } from "cloudinary";
import { v2 as cloudinary } from "cloudinary";
import { prisma } from "@/lib/db/prisma";

export async function uploadImageToMedia(
  file: File,
  folder: string,
  details: { alt?: string | null; caption?: string | null } = {},
) {
  if (file.size === 0) throw new Error("Choose a non-empty image file.");

  const bytes = Buffer.from(await file.arrayBuffer());
  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, uploaded) => {
        if (error) {
          reject(error);
          return;
        }
        if (!uploaded) {
          reject(new Error("Cloudinary returned no uploaded image."));
          return;
        }
        resolve(uploaded);
      },
    ).end(bytes);
  });

  return prisma.media.create({
    data: {
      publicId: result.public_id,
      url: result.url,
      secureUrl: result.secure_url,
      format: result.format,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
      ...details,
    },
  });
}
