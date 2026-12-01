"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";
import sanitizeHtml from "sanitize-html";
import { formCheckboxSchema } from "@/lib/validation/form-checkbox";
import type { ImageUploadReceipt } from "@/lib/media/direct-upload";
import { registerImageUpload, signImageUpload } from "@/lib/media/upload-image";

const experienceImageFolder = "emmanuel-pam/experiences";
const photoIdsSchema = z.array(z.string().min(1).max(255)).max(30);

export async function createExperienceImageUploadSignature() {
  await requireAdmin();
  return signImageUpload(experienceImageFolder);
}

export async function registerExperienceImage(receipt: ImageUploadReceipt) {
  await requireAdmin();
  return registerImageUpload(receipt, experienceImageFolder);
}

const experienceSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  summary: z.string().trim().min(10).max(500),
  content: z.string().trim().max(20000).optional(),
  category: z.string().trim().max(80).optional(),
  location: z.string().trim().max(160).optional(),
  eventDate: z.string().optional(),
  published: formCheckboxSchema,
});

export async function saveExperience(_previousError: string, formData: FormData) {
  await requireAdmin();
  const parsed = experienceSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Check the experience details.";
  const { id, published, eventDate, ...data } = parsed.data;
  const values = {
    ...data,
    content: data.content
      ? sanitizeHtml(data.content, {
          allowedTags: ["p", "br", "strong", "em", "u", "h2", "h3", "ul", "ol", "li", "a", "blockquote", "code", "pre"],
          allowedAttributes: { a: ["href", "title", "target", "rel"] },
          allowedSchemes: ["http", "https", "mailto"],
        })
      : null,
    eventDate: eventDate ? new Date(eventDate) : null,
    published,
    publishedAt: published ? new Date() : null,
  };
  try {
    const managesPhotos = formData.has("managePhotos");
    const selected = photoIdsSchema.safeParse(formData.getAll("mediaId"));
    if (managesPhotos && !selected.success) return "Select up to 30 valid photos.";
    const ids = managesPhotos && selected.success ? [...new Set(selected.data)] : [];
    const links = ids.map((id) => ({ id }));
    const requestedCover = formData.get("coverMediaId");
    const coverId = requestedCover || ids[0];
    const media = ids.length
      ? await prisma.media.findMany({
          where: { id: { in: ids } },
          select: { id: true, secureUrl: true, alt: true },
        })
      : [];
    const cover = media.find((item) => item.id === coverId);
    if (managesPhotos && (media.length !== ids.length || (coverId && !cover))) {
      return "A selected photo is no longer available. Refresh and choose it again.";
    }
    const coverAlt = z.string().trim().max(300).safeParse(formData.get("coverAlt") ?? "");
    if (managesPhotos && !coverAlt.success) return "Use up to 300 characters for cover photo alternative text.";
    const keepLegacyCover = id && !requestedCover && formData.has("keepLegacyCover");
    const imageFields = managesPhotos && !keepLegacyCover
      ? { coverUrl: cover?.secureUrl ?? null, coverAlt: cover ? (coverAlt.data || cover.alt) : null }
      : {};
    if (id) {
      await prisma.experience.update({
        where: { id },
        data: { ...values, ...imageFields, ...(managesPhotos ? { media: { set: links } } : {}) },
      });
    } else {
      await prisma.experience.create({
        data: { ...values, ...imageFields, ...(managesPhotos ? { media: { connect: links } } : {}) },
      });
    }
  } catch (error) {
    console.error("Saving experience failed.", error);
    return "Couldn’t save the experience. Check that its slug is unique and try again.";
  }
  updateTag("published-experiences");
  revalidatePath("/");
  revalidatePath("/experiences");
  revalidatePath(`/experiences/${values.slug}`);
  redirect("/admin/experiences");
}

export async function deleteExperience(id: string) {
  await requireAdmin();
  await prisma.experience.delete({ where: { id } });
  updateTag("published-experiences");
  revalidatePath("/");
  revalidatePath("/experiences");
}
