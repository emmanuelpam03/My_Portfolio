"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";
import { formCheckboxSchema } from "@/lib/validation/form-checkbox";
import { linkedinUrlSchema } from "@/lib/validation/profile-url";
import { parseTechnologyInput } from "@/lib/portfolio-tech-stack";

type ProfileActionState = {
  status: "success" | "error";
  message: string;
};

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
  techStack: z.string().trim().max(2000).transform(parseTechnologyInput)
    .refine((technologies) => technologies.length > 0, "Add at least one technology.")
    .refine((technologies) => technologies.length <= 30, "Use no more than 30 technologies.")
    .refine((technologies) => technologies.every((technology) => technology.length <= 60), "Each technology must be 60 characters or fewer."),
  availability: z.string().trim().max(200).optional(),
  githubUrl: z.string().trim().url().optional().or(z.literal("")),
  linkedinUrl: linkedinUrlSchema,
  email: z.string().trim().email().optional().or(z.literal("")),
  availabilityEnabled: formCheckboxSchema,
});

export async function saveProfile(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  await requireAdmin();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      status: "error",
      message: issue?.path[0] === "linkedinUrl"
        ? "Enter a valid LinkedIn profile URL. You can omit https://."
        : issue?.message ?? "Please check your profile details.",
    };
  }
  const data = parsed.data;
  try {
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
  } catch (error) {
    console.error("Profile save failed.", error);
    return {
      status: "error",
      message: "Could not save your profile. Please try again.",
    };
  }

  updateTag("public-profile");
  updateTag("about-page");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/admin/profile");
  return { status: "success", message: "Profile saved successfully." };
}
