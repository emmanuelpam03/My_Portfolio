"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";
import { cloudinary } from "@/lib/cloudinary";
import { formCheckboxSchema } from "@/lib/validation/form-checkbox";

const projectSchema = z.object({
  id: z.string().optional().transform((value) => value || undefined),
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  summary: z.string().trim().min(10).max(300),
  description: z.string().trim().max(5000).optional(),
  status: z.string().trim().max(50),
  githubUrl: z.string().trim().url().optional().or(z.literal("")),
  liveUrl: z.string().trim().url().optional().or(z.literal("")),
  overview: z.string().trim().max(10000).optional(),
  features: z.string().trim().max(10000).optional(),
  implementation: z.string().trim().max(10000).optional(),
  challenges: z.string().trim().max(10000).optional(),
  lessons: z.string().trim().max(10000).optional(),
  featured: formCheckboxSchema,
  published: formCheckboxSchema,
  coverAction: z.enum(["none", "keep", "remove", "media"]).default("none"),
  coverMediaId: z.string().optional(),
  coverAlt: z.string().trim().max(300).optional(),
  galleryManifest: z.string().max(100000).default("[]"),
});

const galleryManifestSchema = z.array(z.object({
  mediaId: z.string().min(1),
  alt: z.string().trim().max(300).default(""),
  caption: z.string().trim().max(500).default(""),
}));

const uploadSignatureInputSchema = z.object({
  publicId: z.string().min(1).max(255),
  version: z.number().int().positive(),
  signature: z.string().min(1).max(128),
});

type ProjectActionState = {
  status: "idle" | "error";
  message: string;
};

const imageFolder = "emmanuel-pam/projects";
const allowedProjectImageFormats = ["jpg", "jpeg", "png", "webp", "avif"] as const;

function projectError(message: string): ProjectActionState {
  return { status: "error", message };
}

export async function createProjectImageUploadSignature() {
  await requireAdmin();

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Project image uploads are unavailable because Cloudinary is not configured.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const allowedFormats = [...allowedProjectImageFormats];
  const signature = cloudinary.utils.api_sign_request(
    { folder: imageFolder, timestamp, allowed_formats: allowedFormats },
    apiSecret,
  );

  return { cloudName, apiKey, folder: imageFolder, timestamp, allowedFormats, signature };
}

export async function registerProjectImage(input: {
  publicId: string;
  version: number;
  signature: string;
}) {
  await requireAdmin();
  const parsed = uploadSignatureInputSchema.safeParse(input);
  if (!parsed.success) throw new Error("The uploaded image response was invalid.");

  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!apiSecret) throw new Error("Project image uploads are unavailable because Cloudinary is not configured.");

  const expectedSignature = cloudinary.utils.api_sign_request(
    { public_id: parsed.data.publicId, version: parsed.data.version },
    apiSecret,
  );
  if (parsed.data.signature !== expectedSignature) {
    throw new Error("The uploaded image could not be verified.");
  }

  const resource = await cloudinary.api.resource(parsed.data.publicId, { resource_type: "image" });
  if (
    resource.resource_type !== "image" ||
    resource.public_id !== parsed.data.publicId ||
    !resource.public_id.startsWith(`${imageFolder}/`) ||
    !allowedProjectImageFormats.some((format) => format === resource.format) ||
    resource.bytes > 10 * 1024 * 1024
  ) {
    throw new Error("Use a JPG, PNG, WebP, or AVIF image no larger than 10 MB.");
  }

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

export async function saveProject(
  _previousState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  await requireAdmin();
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return projectError(parsed.error.issues[0]?.message ?? "Please check the project details.");
  }

  const { galleryManifest, ...projectInput } = parsed.data;
  let galleryInput: unknown;
  try {
    galleryInput = JSON.parse(galleryManifest);
  } catch {
    return projectError("The project gallery could not be read. Please refresh and try again.");
  }
  const parsedGallery = galleryManifestSchema.safeParse(galleryInput);
  if (!parsedGallery.success) {
    return projectError("Check the gallery images, alternative text, and captions.");
  }
  const gallery = parsedGallery.data;
  if (new Set(gallery.map((image) => image.mediaId)).size !== gallery.length) {
    return projectError("The same image cannot be added to the gallery more than once.");
  }

  const { id, published, githubUrl, liveUrl, coverAction, coverMediaId, coverAlt, ...projectData } = projectInput;
  const existingProject = id
    ? await prisma.project.findUnique({
        where: { id },
        select: { id: true, coverMediaId: true, coverUrl: true, coverAlt: true, publishedAt: true },
      })
    : null;
  if (id && !existingProject) return projectError("This project no longer exists. Refresh and try again.");

  const selectedCoverMediaId = coverAction === "media"
    ? coverMediaId?.trim()
    : coverAction === "keep"
      ? existingProject?.coverMediaId ?? undefined
      : undefined;
  if (coverAction === "media" && !selectedCoverMediaId) {
    return projectError("Choose a cover image from the media library or upload one.");
  }

  const mediaIds = [
    ...gallery.map((image) => image.mediaId),
    ...(selectedCoverMediaId ? [selectedCoverMediaId] : []),
  ];
  const mediaItems = mediaIds.length > 0
    ? await prisma.media.findMany({
        where: { id: { in: [...new Set(mediaIds)] } },
        select: { id: true, secureUrl: true, alt: true },
      })
    : [];
  const mediaById = new Map(mediaItems.map((media) => [media.id, media]));
  if (mediaById.size !== new Set(mediaIds).size) {
    return projectError("One of the selected media items is no longer available. Refresh and try again.");
  }

  let nextCoverMediaId: string | null = null;
  let nextCoverUrl: string | null = null;
  let nextCoverAlt: string | null = null;
  if (coverAction === "keep" && existingProject) {
    nextCoverMediaId = existingProject.coverMediaId;
    nextCoverUrl = existingProject.coverUrl ??
      (existingProject.coverMediaId ? mediaById.get(existingProject.coverMediaId)?.secureUrl ?? null : null);
    nextCoverAlt = coverAlt || existingProject.coverAlt || `${parsed.data.title} cover image`;
  } else if (coverAction === "media" && selectedCoverMediaId) {
    const coverMedia = mediaById.get(selectedCoverMediaId);
    if (!coverMedia) return projectError("Choose a valid cover image from the media library.");
    nextCoverMediaId = coverMedia.id;
    nextCoverUrl = coverMedia.secureUrl;
    nextCoverAlt = coverAlt || coverMedia.alt || `${parsed.data.title} cover image`;
  } else if (coverAction !== "remove" && coverAction !== "none" && existingProject?.coverUrl) {
    nextCoverUrl = existingProject.coverUrl;
    nextCoverAlt = coverAlt || existingProject.coverAlt || `${parsed.data.title} cover image`;
  }

  if (published && !nextCoverUrl) {
    return projectError("Add a cover image before publishing. Drafts can be saved without one.");
  }

  const missingMedia = gallery.find((image) => !mediaById.has(image.mediaId));
  if (missingMedia) return projectError("One of the gallery images is no longer available. Refresh and try again.");

  const projectValues = {
    ...projectData,
    githubUrl: githubUrl || null,
    liveUrl: liveUrl || null,
    published,
    publishedAt: published ? existingProject?.publishedAt ?? new Date() : null,
    coverMediaId: nextCoverMediaId,
    coverUrl: nextCoverUrl,
    coverAlt: nextCoverAlt,
  };
  const project = await prisma.$transaction(async (transaction) => {
    const savedProject = id
      ? await transaction.project.update({ where: { id }, data: projectValues })
      : await transaction.project.create({ data: projectValues });

    await transaction.projectImage.deleteMany({ where: { projectId: savedProject.id } });
    if (gallery.length > 0) {
      await transaction.projectImage.createMany({
        data: gallery.map((image, position) => ({
          projectId: savedProject.id,
          mediaId: image.mediaId,
          position,
          alt: image.alt || null,
          caption: image.caption || null,
        })),
      });
    }

    return savedProject;
  });

  updateTag("published-projects");
  updateTag("about-page");
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/about");
  revalidatePath(`/projects/${project.slug}`);
  redirect("/admin/projects");
}

export async function deleteProject(id: string) {
  await requireAdmin();
  const project = await prisma.project.findUnique({ where: { id }, select: { slug: true } });
  if (!project) return;
  await prisma.project.delete({ where: { id } });
  updateTag("published-projects");
  updateTag("about-page");
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/about");
  revalidatePath(`/projects/${project.slug}`);
}
