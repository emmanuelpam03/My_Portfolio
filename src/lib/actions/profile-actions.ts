"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  role: z.string().trim().min(2).max(100),
  secondaryRole: z.string().trim().max(100).optional(),
  location: z.string().trim().max(100).optional(),
  university: z.string().trim().max(160).optional(),
  degree: z.string().trim().max(160).optional(),
  graduationYear: z.coerce.number().int().min(2000).max(2100),
  introduction: z.string().trim().max(1000).optional(),
  about: z.string().trim().max(5000).optional(),
  currentInterests: z.string().trim().max(1000).optional(),
  availability: z.string().trim().max(200).optional(),
  githubUrl: z.string().trim().url().optional().or(z.literal("")),
  linkedinUrl: z.string().trim().url().optional().or(z.literal("")),
  email: z.string().trim().email().optional().or(z.literal("")),
  availabilityEnabled: z.coerce.boolean(),
});

export async function saveProfile(formData: FormData) {
  await requireAdmin();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid profile");
  const data = parsed.data;
  await prisma.profile.upsert({
    where: { id: "profile" },
    update: {
      ...data,
      githubUrl: data.githubUrl || null,
      linkedinUrl: data.linkedinUrl || null,
      email: data.email || null,
    },
    create: {
      id: "profile",
      ...data,
      githubUrl: data.githubUrl || null,
      linkedinUrl: data.linkedinUrl || null,
      email: data.email || null,
    },
  });
  revalidatePath("/");
  revalidatePath("/about");
}
