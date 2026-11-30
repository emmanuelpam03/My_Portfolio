"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";
import sanitizeHtml from "sanitize-html";
import { formCheckboxSchema } from "@/lib/validation/form-checkbox";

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

export async function saveExperience(formData: FormData) {
  await requireAdmin();
  const parsed = experienceSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid experience");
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
  await (id
    ? prisma.experience.update({ where: { id }, data: values })
    : prisma.experience.create({ data: values }));
  updateTag("published-experiences");
  revalidatePath("/");
  revalidatePath("/experiences");
  redirect("/admin/experiences");
}

export async function deleteExperience(id: string) {
  await requireAdmin();
  await prisma.experience.delete({ where: { id } });
  updateTag("published-experiences");
  revalidatePath("/");
  revalidatePath("/experiences");
}
