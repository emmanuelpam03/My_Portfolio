import "server-only";

import { z } from "zod";
import { cloudinary } from "@/lib/cloudinary";
import { maxUploadImageBytes } from "@/lib/media/direct-upload";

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
  const signature = cloudinary.utils.api_sign_request(
    { folder, timestamp, allowed_formats: allowedFormats },
    apiSecret,
  );

  return { cloudName, apiKey, folder, timestamp, allowedFormats, signature };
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
