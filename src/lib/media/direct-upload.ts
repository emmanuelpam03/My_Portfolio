export const maxUploadImageBytes = 10 * 1024 * 1024;

export type ImageUploadReceipt = {
  publicId: string;
  version: number;
  signature: string;
};

type ImageUploadCredentials = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  allowedFormats: string[];
  signature: string;
};

export async function uploadDirectImage(
  file: File,
  credentials: ImageUploadCredentials,
): Promise<ImageUploadReceipt> {
  const data = new FormData();
  data.set("file", file);
  data.set("api_key", credentials.apiKey);
  data.set("timestamp", String(credentials.timestamp));
  data.set("folder", credentials.folder);
  data.set("allowed_formats", credentials.allowedFormats.join(","));
  data.set("signature", credentials.signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(credentials.cloudName)}/image/upload`,
    { method: "POST", body: data },
  );
  const body: unknown = await response.json();
  if (!response.ok) {
    const message = typeof body === "object" && body !== null &&
      "error" in body && typeof body.error === "object" && body.error !== null &&
      "message" in body.error && typeof body.error.message === "string"
      ? body.error.message
      : "Cloudinary could not upload this image.";
    throw new Error(message);
  }

  if (typeof body !== "object" || body === null ||
      !("public_id" in body) || typeof body.public_id !== "string" ||
      !("version" in body) || typeof body.version !== "number" ||
      !("signature" in body) || typeof body.signature !== "string") {
    throw new Error("Cloudinary returned an invalid upload response.");
  }

  return {
    publicId: body.public_id,
    version: body.version,
    signature: body.signature,
  };
}
