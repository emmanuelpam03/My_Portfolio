"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/server";
import { formCheckboxSchema } from "@/lib/validation/form-checkbox";
import { linkedinUrlSchema } from "@/lib/validation/profile-url";
import { parseTechnologyInput } from "@/lib/portfolio-tech-stack";
import { signImageUpload, verifyImageUpload } from "@/lib/media/upload-image";
import type { ImageUploadReceipt } from "@/lib/media/direct-upload";

type ProfileActionState = {
  status: "success" | "error";
  message: string;
};

const portraitFolder = "emmanuel-pam/portraits";
const portraitInput = z.object({
  slot: z.enum(["home", "about"]),
  mediaId: z.string().max(255),
  alt: z.string().trim().max(300),
});

function refreshProfilePages() {
  updateTag("public-profile");
  updateTag("about-page");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/admin/profile");
}

export async function createPortraitUploadSignature() {
  await requireAdmin();
  try {
    return { credentials: signImageUpload(portraitFolder) };
  } catch {
    return { error: "Portrait uploads are unavailable. Check the Cloudinary configuration." };
  }
}

export async function saveProfilePortrait(
  input: z.input<typeof portraitInput>,
  receipt?: ImageUploadReceipt,
): Promise<ProfileActionState> {
  await requireAdmin();
  const parsed = portraitInput.safeParse(input);
  if (!parsed.success) return { status: "error", message: "Check the portrait selection and alternative text." };

  const { slot, mediaId, alt } = parsed.data;
  try {
    const image = receipt ? await verifyImageUpload(receipt, portraitFolder) : null;
    const saved = await prisma.$transaction(async (transaction) => {
      const media = image
        ? await transaction.media.upsert({
            where: { publicId: image.public_id },
            create: {
              publicId: image.public_id,
              url: image.url,
              secureUrl: image.secure_url,
              format: image.format,
              width: image.width,
              height: image.height,
              bytes: image.bytes,
              alt: alt || null,
            },
            update: {},
            select: { id: true },
          })
        : mediaId
          ? await transaction.media.findUnique({ where: { id: mediaId }, select: { id: true } })
          : null;
      if (!media && mediaId) return false;

      const portraitId = media?.id ?? null;
      const portraitAlt = portraitId && alt ? alt : null;
      const data = slot === "home"
        ? { homePortraitId: portraitId, homePortraitAlt: portraitAlt }
        : { aboutPortraitId: portraitId, aboutPortraitAlt: portraitAlt };
      await transaction.profile.upsert({
        where: { id: "profile" },
        create: { id: "profile", ...data },
        update: data,
      });
      return true;
    });
    if (!saved) return { status: "error", message: "That image is no longer available. Choose another image." };
  } catch (error) {
    console.error("Profile portrait save failed.", error);
    return { status: "error", message: "Couldn’t save the portrait. Please try again." };
  }

  refreshProfilePages();
  return { status: "success", message: `${slot === "home" ? "Home" : "About"} portrait saved.` };
}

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

  refreshProfilePages();
  return { status: "success", message: "Profile saved successfully." };
}
