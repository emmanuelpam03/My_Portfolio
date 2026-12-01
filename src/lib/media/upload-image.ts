import "server-only";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { cloudinary } from "@/lib/cloudinary";
import { prisma } from "@/lib/db/prisma";
import { maxUploadImageBytes, type ImageUploadReceipt } from "@/lib/media/direct-upload";

const uploadSignatureInputSchema = z.object({
  publicId: z.string().min(1).max(255),
  version: z.number().int().positive(),
  signature: z.string().min(1).max(128),
});

const allowedFormats = ["jpg", "jpeg", "png", "webp", "avif"];

export function signImageUpload(folder: string) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Image uploads are unavailable because Cloudinary is not configured.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const filename = randomUUID();
  const destination = process.env.CLOUDINARY_FOLDER_MODE === "fixed"
    ? { folder, public_id: filename }
    : { asset_folder: folder, public_id: `${folder}/${filename}` };
  const parameters = {
    ...destination,
    timestamp: String(timestamp),
    allowed_formats: allowedFormats.join(","),
    overwrite: "false",
  };
  const signature = cloudinary.utils.api_sign_request(
    parameters,
    apiSecret,
  );

  return { cloudName, apiKey, parameters, signature };
}

export async function verifyImageUpload(input: unknown, folder: string) {
  const parsed = uploadSignatureInputSchema.safeParse(input);
  if (!parsed.success) throw new Error("The uploaded image response was invalid.");

  const { publicId, version, signature } = parsed.data;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!apiSecret) throw new Error("Image uploads are unavailable because Cloudinary is not configured.");

  const expectedSignature = cloudinary.utils.api_sign_request({ public_id: publicId, version }, apiSecret);
  if (signature !== expectedSignature || !publicId.startsWith(`${folder}/`)) {
    throw new Error("The uploaded image could not be verified.");
  }

  const resource = await cloudinary.api.resource(publicId, { resource_type: "image" });
  if (
    resource.resource_type !== "image" ||
    resource.public_id !== publicId ||
    !allowedFormats.includes(resource.format) ||
    resource.bytes > maxUploadImageBytes
  ) {
    throw new Error("Use a JPG, PNG, WebP, or AVIF image no larger than 10 MB.");
  }

  return resource;
}

export async function registerImageUpload(input: ImageUploadReceipt, folder: string) {
  const resource = await verifyImageUpload(input, folder);
  const media = await prisma.media.upsert({
    where: { publicId: resource.public_id },
    create: {
      publicId: resource.public_id,
      url: resource.url,
      secureUrl: resource.secure_url,
      format: resource.format,
      width: resource.width,
      height: resource.height,
      bytes: resource.bytes,
    },
    update: {
      url: resource.url,
      secureUrl: resource.secure_url,
      format: resource.format,
      width: resource.width,
      height: resource.height,
      bytes: resource.bytes,
    },
    select: { id: true, secureUrl: true, alt: true, caption: true },
  });

  return { id: media.id, url: media.secureUrl, alt: media.alt, caption: media.caption };
}
