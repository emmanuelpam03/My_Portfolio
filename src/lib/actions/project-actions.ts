"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";

const projectSchema = z.object({
  id: z.string().optional(),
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
  featured: z.coerce.boolean(),
  published: z.coerce.boolean(),
});

export async function saveProject(formData: FormData) {
  await requireAdmin();
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid project");

  const { id, published, githubUrl, liveUrl, ...data } = parsed.data;
  const values = {
    ...data,
    githubUrl: githubUrl || null,
    liveUrl: liveUrl || null,
    published,
    publishedAt: published ? new Date() : null,
  };

  const project = id
    ? await prisma.project.update({ where: { id }, data: values })
    : await prisma.project.create({ data: values });

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${project.slug}`);
  redirect("/admin/projects");
}

export async function deleteProject(id: string) {
  await requireAdmin();
  const project = await prisma.project.findUnique({ where: { id }, select: { slug: true } });
  if (!project) return;
  await prisma.project.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${project.slug}`);
}
