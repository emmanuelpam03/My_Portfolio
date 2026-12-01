import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/db/prisma";

export async function getPublishedProjects() {
  "use cache";
  cacheLife("hours");
  cacheTag("published-projects");

  try {
    return await prisma.project.findMany({
      where: { published: true },
      orderBy: [{ featuredAt: "asc" }, { featured: "desc" }, { updatedAt: "desc" }],
      include: {
        categories: true,
        technologies: { include: { technology: true } },
        coverMedia: { select: { secureUrl: true } },
      },
    });
  } catch {
    return [];
  }
}

export async function getPublishedProject(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("published-projects");

  try {
    return await prisma.project.findFirst({
      where: { slug, published: true },
      include: {
        categories: true,
        technologies: { include: { technology: true } },
        coverMedia: { select: { secureUrl: true, alt: true, caption: true } },
        galleryImages: {
          orderBy: { position: "asc" },
          include: { media: { select: { secureUrl: true, alt: true, caption: true } } },
        },
      },
    });
  } catch {
    return null;
  }
}

export async function getPublishedExperiences() {
  "use cache";
  cacheLife("hours");
  cacheTag("published-experiences");

  try {
    return await prisma.experience.findMany({
      where: { published: true },
      orderBy: [{ eventDate: "desc" }, { publishedAt: "desc" }],
      include: { projects: true, media: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] } },
    });
  } catch {
    return [];
  }
}

export async function getPublishedExperience(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("published-experiences");

  try {
    return await prisma.experience.findFirst({
      where: { slug, published: true },
      include: { projects: true, media: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] } },
    });
  } catch {
    return null;
  }
}

export async function getPublishedPhotos(skip: number, take: number) {
  "use cache";
  cacheLife("hours");
  cacheTag("published-photos");

  try {
    return await findPublishedPhotos(skip, take);
  } catch {
    return [];
  }
}

function findPublishedPhotos(skip: number, take: number) {
  return prisma.photo.findMany({
    where: { published: true },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }, { id: "asc" }],
    select: {
      id: true,
      title: true,
      alt: true,
      caption: true,
      url: true,
      media: { select: { width: true, height: true } },
    },
    skip,
    take,
  });
}

export async function getPhotoGalleryBatch(offset: number) {
  "use cache";
  cacheLife("hours");
  cacheTag("published-photos");

  const batchSize = 11;
  const results = await findPublishedPhotos(offset, batchSize + 1);
  return { photos: results.slice(0, batchSize), hasMore: results.length > batchSize };
}

export async function getProfile() {
  "use cache";
  cacheLife("hours");
  cacheTag("public-profile");

  try {
    return await prisma.profile.findUnique({
      where: { id: "profile" },
      select: {
        name: true,
        role: true,
        secondaryRole: true,
        introduction: true,
        university: true,
        degree: true,
        graduationYear: true,
        location: true,
        availability: true,
        availabilityEnabled: true,
        about: true,
        currentInterests: true,
        techStack: true,
        email: true,
        githubUrl: true,
        linkedinUrl: true,
        homePortraitAlt: true,
        homePortrait: { select: { secureUrl: true, alt: true } },
        aboutPortraitAlt: true,
        aboutPortrait: { select: { secureUrl: true, alt: true } },
      },
    });
  } catch {
    return null;
  }
}
